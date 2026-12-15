# Performance Overhaul — test deployment
Production is unchanged (6.0 Preview 1): https://tihiy-bereg-aysu.onrender.com
Separate free Render diagnostic web service: https://tihiy-bereg-performance-test.onrender.com
Live deploy dep-dcgm8rq9lscs73da73ng, commit 8234f68d1d1cf30788afe5e7f1e8fbb3211bfaec. Auto-deploy disabled. The separate origin has separate localStorage saves.
## Results
- Run 49581457868: actual framebuffer warmup reduced observed max worldTick from 805.4 ms (prior run 49388053061) to 27 ms on the matched synthetic route. 245 startup programs versus 197 previously; getProgramInfoLog samples 26 versus 1379 (sampling runs not normalized). Normal RAF remains very slow under SwiftShader.
- Run 49583265611: normal keyboard walking, driving, one office interaction and F3 export passed. Matched 240-frame RAF synthetic test without gl.finish, baseline P2 (before real framebuffer warmup and runtime patch) / candidate: mean FPS 2.716 / 2.684; 1% low .750 / .900; P99 1133.3 / 1099.9 ms; max 1716.5 / 1116.6 ms. No claim of hardware target. CPU profiling candidate max worldTick 30.8 ms. The new fixed movement accumulator, exact unchanged pose cache and static region matrix cache are included in the test deployment. No global fixed-step interpolation, full AI scheduling or time-budgeted streaming rewrite yet.
- Run 49584399125: live site HTTP 200, actual new-game startup, F3 and JSON download passed, no page errors. Separate sequential audit of five existing presets and four day/night rain combinations succeeded as a test harness: 38 new programs switching 0→1 and one additional nighttime program. Other observed transitions zero; this does not establish all variants warmed, since startup presets were not tested independently and the short observation window was limited.
- GPU timing available in SwiftShader but this is software rendering. Target RTX 3080 1440p still unverified.
## Test
Launch the test site, choose intended graphics profile, F3, play (walk, drive, enter interiors), click Export JSON and send the file. Export is bounded to latest 18000 sampled frames, live stats last 600; unsupported metrics null. GPU queries asynchronous, no forced sync per ordinary frame.
## Remaining blockers
Shader variants on preset change; independent startup coverage across presets; full frame-loop / NPC and traffic scheduling; full performance stress and long-term memory audit; hardware acceptance. Main production remains untouched. Do not resume new content or declare Final until required performance and functional checks pass.
