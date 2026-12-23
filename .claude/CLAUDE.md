# Kaiser: writing rules

**The story is the point. When a rule fights readability, readability wins.**

- Write chapters in Turkish from the start: `content/stories/kaiser/chapters/`.
- Write the wiki in English: `content/stories/kaiser/docs/`.
- Each rule has one home. This file owns voice, `turkce` owns spelling, `canon` owns facts, `doc-sync` owns the wiki.

## Register

| Chapters | Write | Model |
|---|---|---|
| 1-2 | Finished prose: full scenes, dialogue, paragraph breaks, no scene numbers | Ch1 |
| 3 onward | Draft: full Turkish sentences in condensed running prose, numbered `1 - `, `2 - ` | Ch4 |

- In a draft keep every tool, wound, number and object. Skip only the craft pass: no rhythm work, no refrains.
- Polish a draft only when asked for that chapter. Drafts are not the house standard.

## Sentences

These hold for every Turkish text, chat replies included.

1. **Think in Turkish.** Every sentence must be able to stand in a book first written in Turkish. If not, rebuild it.
2. **One idea, one sentence, everyday words.** Never cut one idea into several sentences, never chain short ones for
   effect. Bind what belongs together with *-ınca, -ıp, -ken* or a plain connective; a draft may bind with commas.
3. **Every sentence tells something new.** If the reader loses nothing without it, delete it. Never write that a thing is
   unknown, unexplained, unique or unlike the others.
4. **Give a decision its reason, and a creature's body and habit theirs.** When the user leaves a cause unexplained, leave it
   out and do not mention that it is missing.
5. **Write what happens, not what doesn't.** *Başka ses yoktur* → *Duyduğu her ses bu ikisinden birine çıkar*. Negate only
   when he acts on the missing thing.
6. **Every sentence has a verb,** after a colon or a bold lead-in too.
7. **Use a real verb instead of *vardır* / *yoktur*,** and vary it: *durur* in every line is the same fault.
8. **Connect with *ama, çünkü, bu yüzden*.** *Ne var ki, oysa, hâlbuki, üstelik, dolayısıyla*: one per chapter at most.
   Never two contrasts in one sentence, never open with *Ve* / *Ama* for effect.
9. **Keep the concrete, cut the ornament.** Tool, wound, number and reasoning step stay. Adjectives and mood go, and so
   does all praise of a character: the reader judges from what they do.
10. **Show the vast in one glimpse.** Technical work may take its full length.
11. **Say strange and enormous things plainly.** Emotion comes from action and consequence.
12. **Keep the iyelik eki.** *Diz tutar* → *dizi tutar*.
13. **Fix a weak sentence by rewriting it,** never by adding to it. In doubt, cut.

**Never write:**

- personification: *acı bacağını kilitler*
- an invented metaphor: *kapıları sökülmüş bir bina gibidir*
- an aphorism, or a scene that sets one up: *Yazılım yanılabilir. Zincir yanılmaz.*
- a translated idiom or connective: *birkaç kalp atımı, tam olarak, işte bu, şurada başlar*
- a heavy noun chain: *…olmasının sebebi …olmasıdır*, *on dakikalık işe muhtaç bir lamba*
- *bu / şu / o* with no clear referent, a causative where a simple verb works, English "whether" (use *olup olmadığını*)
- a forced idiom; real ones are welcome where they fit: *taş kesilmek, tabana kuvvet*
- *-maktadır / -mektedir*
- an em dash in Turkish text, site strings included; English docs may use it

## Narration

- **Tense:** geniş zaman. *-yor* only for an action of this very moment, past only for backstory. Never flip a whole
  scene to another tense while polishing.
- **Point of view:** what Kaiser senses and works out now. The narrator explains only the world's metaphysics, briefly.
- **Repetition:** cut every repeated word, image and sentence shape. A refrain returns only if it means more.
  İkilemeler (*şerit şerit*) are no fault.
- **A blunt line of its own:** rarely.
- **Dialogue:** double quotes.

## Before you hand over

- **Turkish text:** run the `turkce` skill.
- **A fact of the world:** run the `canon` search before you write, change, delete or judge it. The user's latest word
  wins. Tell the user what is theirs and what is your proposal.
- **A chapter:** run `doc-sync`.

## Story

Scene technique is in `content/stories/kaiser/docs/craft/narrative-rules.md`; read it before planning a scene.

- **Consistency:** nobody acts on what they were never told or shown. After changing a chapter, recheck names, timeline
  and who knows what in the others.
- **Information:** track what happened, what Kaiser believes, what the reader infers, what the institution records. A
  wrong conclusion must be a smart answer to little evidence.
- **Residue:** every substantial scene leaves a cost, clue, debt, reputation or false belief.
- **Danger:** first prove someone competent, then break one precise assumption of theirs.
- **Power:** prefer preparation, testing and restraint. Kaiser has technical leverage, not invulnerability.
- **World:** show it through work: repair, food, wages, law, injury. A quiet routine builds attachment, hierarchy or
  the next conflict.
- **Later reveals:** change the meaning of an earlier repair, gift or threat. Do not bring louder enemies.
- **Violence:** set objective, terrain, false assumption and retreat first. Afterward count wounds, tools, witnesses,
  law and belief.
- **Humor:** from clashing priorities, or Kaiser's image against his private calculation. Never from injury or stupid
  locals.

## Fixed canon

- Kaiser puts **two fingers to his forehead** before he solves something. The gesture survives his death and memory loss;
  its origin does not.
- **The old world gets one chapter:** Ch1.
- **Arc 1 runs on worth, not on a bond.** No mentor and no loved one in the old world.

## Chapter files

- Wrap source lines at about 92 characters. Leave wording, paragraph breaks and frontmatter alone.
- **Kısa Notlar:** mark a technical, anatomical or world term at first use with `¹ ² ³`. End the chapter with `---`,
  `### Kısa Notlar` and a numbered list, one sentence each. No ordinary words, no repeats, no unearned mysteries.
- **Cover:** `content/stories/kaiser/assets/chapter-N.png`, `/assets/chapter-N.png` in frontmatter, made with the `agy`
  skill.
  - One subject that is in the chapter: a place, weather, wreckage, object or machine. Never a person, figure or
    silhouette. No text.
  - Muted palette, cinematic painterly style, dramatic natural light, square 1:1, one set with the others.
