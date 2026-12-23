---
name: agy
description: Delegate work to Gemini agents (always the newest Gemini at high effort by default; -m and -e pick another model or effort) through the agy / Antigravity CLI - run one or many prompts in parallel, keep named multi-turn sessions, let the agent read project files and edit a file itself, and generate images. Also for Turkish requests - agenta sor, gemini'ye yaptır, paralel çalıştır, dosyayı düzelttir, görsel üret, resim oluştur, kapak görseli yap. Use whenever work should be handed to an external Gemini agent instead of being done in this session, and to check image quota before generating. Run the driver with `uv run`, never with python or python3: Python is not installed on this machine.
---

# agy: Gemini agents from the command line

agy has no HTTP API, only `agy --print`, one process a task. Everything goes through `.claude/skills/agy/agy.py`
(paths relative to the repo root). **Always start it with `uv run`.** Do not try `python`, `python3` or `py`: Python is
not installed here, and uv brings its own along with Pillow.

Never write a model name into this skill or the driver. The default is looked up: the newest Gemini in `agy models`
(highest version: 4, 5, 6...) at effort `high`, list cached a day (delete
`~/.gemini/antigravity-cli/claude-model-list.txt` to refresh now). If the lookup fails, agy picks its own model at that
effort. `-e` sets the effort (`low`, `medium`, `high`, `xhigh`, `max`). Use `xhigh` or `max` only when asked: they
empty the five-hour quota fast. `-m` takes a short name (`carbon`, `orchestrator`, `opus`) or a full id and picks the
newest match. `agy usage` shows what is left.

```bash
uv run .claude/skills/agy/agy.py ask "Find the race in this file." -f src/queue.py -e xhigh
```

```bash
uv run .claude/skills/agy/agy.py ask "Plan the migration." -m orchestrator
```

```bash
uv run .claude/skills/agy/agy.py ask "Prompt A" "Prompt B" -j 2 --json
```

```bash
uv run .claude/skills/agy/agy.py edit docs/app/face.md "Apply the brief in the last file." -f brief.md
```

```bash
uv run .claude/skills/agy/agy.py ask "Which guard refuses a forged id?" -s worker
```

```bash
uv run .claude/skills/agy/agy.py quota
```

```bash
uv run .claude/skills/agy/agy.py image "a forest road at dusk" "a broken cart wheel" -o a.png b.png --aspect 16:9
```

- `ask` flags: `-f` file to read first (repeatable), `-s` named session, `-d` extra dir, `-m` model, `-e` effort,
  `-j` jobs (4), `-t` timeout (300), `--json`. Anything after `--` goes to agy verbatim (`--json-schema`,
  `--mode plan`...), but never `--print`, `--output-format`, `--conversation`, `--model` or `--effort`.
- `edit` stages the file in temp, lets the agent edit it, diffs it back, keeps `<name>.bak`. `--dry-run` prints only.
  Put the brief in a `-f` file, not argv (console encoding), and read the diff.
- `-s` prompts run in order, not parallel. Delete `~/.gemini/antigravity-cli/claude-sessions/NAME.id` to restart.
- `image`: one `-o` per prompt, `--ref` reference images, `-j` (3), `-t` (420), `--force` past a blocked quota.
  Each image is a full turn (40-90 s). English prompts work better. Always look at the result.
- `selftest` checks the driver after an agy update, with no image quota spent.

## Gotchas

- The agent may write only to the system temp dir. A write anywhere else is denied silently: empty answer, nothing
  changed. That is why `edit` stages. Granting more needs `~/.gemini/antigravity-cli/settings.json`, which Claude can't edit.
- Its cwd is agy's scratch dir: hand-written prompts need absolute paths.
- It reaches for `run_command` to read or move files, which is denied and kills the run. Keep the driver's
  "view_file, never run_command" and "no shell" lines.
- Failures come as a record, not an exit code. A denied tool is `SUCCESS` with an empty response and the reason on stderr.
- agy's own `--effort` clashes with a suffixed model (`invalid model selection`). The driver's `-e` picks the id
  with that suffix instead, so use `-e`, never `-- --effort`.

- `quota` only sees a 429 agy logged. Exhaustion often shows up in the reply instead: stop, the next try fails the same.
- The image tool ignores the output path and writes JPEG to `brain/<conversation>/`; the driver matches a unique name.
  Left alone it regenerates 2-4 times a turn, each costing quota.
- A black window flashing is agy's pseudo-console under Windows Terminal. Setting the Windows default terminal to
  Console Host stops it.
- The diff is far bigger than asked: the agent rewrote. Restore `.bak` and name the passage.
