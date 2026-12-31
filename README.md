# Whiteboard demo video: a Claude skill

Makes narrated whiteboard demo videos for hackathons: a real hand draws the story, your real app plays inside a drawn laptop, stage or crowd, one voice tells it, with music and captions.

**Use it:** open any project in Claude Code and say *"make a demo video for this project"*, or type `/whiteboard-demo-video`.

**Install on a computer:** put this folder at `~/.claude/skills/whiteboard-demo-video` (Windows: `C:\Users\<you>\.claude\skills\whiteboard-demo-video`), then start a new Claude Code session.

**Needs:** Node 22+, ffmpeg, Chrome or Edge, and for a generated voice a Gemini API key (`GEMINI_API_KEY` in the project's `.env`).

**Licence:** the code and instructions are MIT (`LICENSE`). The art, hand photo, music and font keep their own licences, and the music must be credited: see `LICENSES.md`.
