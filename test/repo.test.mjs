import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { readFileSync, readdirSync } from "node:fs"
import { test } from "node:test"

const root = new URL("../", import.meta.url)
const read = (path) => readFileSync(new URL(path, root), "utf8")
const files = execFileSync("git", ["ls-files"], { cwd: root, encoding: "utf8" }).trim().split("\n")

test("only the public support address appears", () => {
  const found = files.flatMap((path) => read(path).match(/[\w.+-]+@[\w-]+\.[a-z]{2,}/gi) ?? [])
  assert.deepEqual([...new Set(found)], ["support@styrki.com"])
})

test("no paths from someone's computer", () => {
  assert.deepEqual(files.filter((path) => !path.startsWith("test/") && /\/(Users|home|private)\/[a-z]/.test(read(path))), [])
})

test("the skills only name tools that exist", () => {
  // Tools of https://styrki.com/api/mcp that the skills use. Update together with the server.
  const tools = `activate_program cancel_planned_workout create_program generate_cardio_prescription generate_program_blueprint
    generate_session_prescription get_active_program get_cardio_sessions get_exercise_history get_personal_best_history
    get_personal_bests get_plan_workout_quota get_planned_workouts get_progression get_recent_sessions get_recovery_vitals
    get_sleep_summary get_styrki_score get_training_profile get_volume_summary get_weekly_progress import_history
    list_frequent_exercises log_cardio_session log_session pause_program plan_workout preview_history_import resume_program
    search_exercises skip_program undo_skip_program update_planned_workout`.split(/\s+/)
  const named = readdirSync(new URL("plugin/skills", root)).flatMap(
    (skill) =>
      read(`plugin/skills/${skill}/SKILL.md`).match(
        /\b(?:get|list|search|log|plan|update|cancel|create|activate|pause|resume|skip|undo|generate|preview|import)_[a-z_]+\b/g,
      ) ?? [],
  )
  assert.deepEqual([...new Set(named)].sort(), tools.sort())
})
