---
name: canon
description: Run BEFORE writing, changing or deleting any rule, creature, place or custom of the Kaiser world, and before calling two facts a contradiction. One command searches everything the user has said in every past session, then the docs, then the chapters. Also use it when cleaning up docs, when adding a new world fact, or when the user says something like "daha önce konuşmuştuk", "unutuyorsun", "bunu ben söylemiştim", "çelişki var mı", "uydurduğun kısımlar".
---

# Canon

A summarized session loses details. Do not trust memory, search:

```bash
node .claude/skills/canon/ask.mjs "hortlak|revenant" "taş|stone"
```

Each argument is a regular expression, and all of them must match. **Give every word in both languages:** the docs are in
English, the user and the chapters are in Turkish. The output has three parts: the user's words (newest first), the docs,
the chapters. The user dictates by voice, so names can come out garbled; if nothing turns up, try another spelling or
search for the topic alone.

**One creature or one fact:** run the search yourself and open only the entry it points at. **A whole region, people or
theme,** spread over several pages: send the `wiki-finder` agent (Sonnet) with the thing's names in both languages, and work
from the passages it brings back. Do not open the same pages again.

## Who is right

1. The user's latest word.
2. A published chapter. If the user's word contradicts a chapter, show both and ask.
3. An older word of the user's.
4. The docs. A line in the docs is no proof that the user said it; some of those lines are Claude's own additions.

## What to do

- **Two places disagree:** find which one came from the user and correct the other. If no source turns up, delete nothing
  and ask.
- **Deleting:** search for its words first. Never delete a detail the user gave, however small.
- **Adding:** search every rule it touches (stone, death, fire, body, price, place) and test it on the chapter scenes.
- **Afterwards:** search the changed rule once more, so that its old form is left nowhere. Tell the user what is their own
  word and what is your proposal.
