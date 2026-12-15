Before-gate outputs for W2-7, run on a9c413c (the Day 6 tip) from a git archive of that commit, with AXE_CORE set so slice43 runs its axe half.
unit 35/35, e2e 995 PASS (48 slices), selftest 50/0, axe 96 states 0 violations, 72 screenshots, controls inventory.
Screenshots for the pixel diff are in /tmp/w2d7-shots/before-96 and before-72 (not committed, as in Days 4 to 6).
slice49-on-before.txt: the new acceptance slice run against a9c413c; it fails there (no ui icons, emoji in visible text) and crashes on the missing ui() helper.
emoji-inventory.txt: scanner output at a9c413c.
