# skill-integration-for-next-video

- `animation-skills/`: six Claude Code animation skills (`zach-d-films`, `stick-figure`, `minimalistic-graphics`, `breakdown`, `map-route`, `graph`). A subset of [claude-animation-skills](https://github.com/artemnovitckii/claude-animation-skills) by Artem Novitckii, MIT licensed (see `animation-skills/LICENSE`).
- `videos/falling-elevator/`: source of the Short "What if you jump in a falling elevator?" (script, voice, scenes, sound, subtitles).
- `.claude/skills/`: links to the six skills, so Claude Code finds them when it opens this repository.
- `examples/`: sample specs for the four quick skills.

Rendered videos, installed packages and voice models are not stored here.

## Set up and build

Needs ffmpeg, Node.js 18+ and Python 3.10 to 3.13. The setup downloads about 1 GB of voice models once.

```bash
bash animation-skills/kit/setup.sh --voice
```

```bash
bash videos/falling-elevator/build.sh
```

`videos/midnight-pizza/` is the source of the Max & Bones Short "Never Open the Door at Midnight" (two voices, lip sync). Build it with `bash videos/midnight-pizza/build.sh`; its YouTube text is in `PUBLISH.md`.
