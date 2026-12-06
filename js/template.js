// The app's markup. The 2D view, the 3D view and the sheets all hang off these ids.
export const TEMPLATE = `<div class="app">
  <div class="top">
    <button class="playbtn" id="pb-openPlays" aria-haspopup="dialog"><span><b id="pb-playName"></b><small id="pb-playCat"></small></span><span class="chg">Plays</span></button>
    <button class="viewbtn" id="pb-view" aria-pressed="false" aria-label="Switch between the 2D diagram and the 3D court">3D</button>
    <button class="fsbtn" id="pb-fs" aria-pressed="false" aria-label="Full screen"><svg viewBox="0 0 22 22" aria-hidden="true"><path id="pb-fsIcon" d="M3 8V3h5M14 3h5v5M19 14v5h-5M8 19H3v-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    <button class="menubtn" id="pb-openMenu" aria-label="Player names and key" aria-haspopup="dialog"><svg viewBox="0 0 22 22" aria-hidden="true"><path d="M3 6h16M3 11h16M3 16h16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>
  </div>

  <div class="posrow" id="pb-posrow"><div class="lbl" id="pb-posLbl">I&rsquo;m number</div><div class="positions" id="pb-positions" role="group" aria-labelledby="pb-posLbl"></div></div>

  <div class="stage" id="pb-stage"></div>
  <div class="stage3d" id="pb-stage3d" hidden><p class="hint3d" id="pb-hint3d">Drag to look around</p></div>

  <div class="prog" id="pb-prog" role="group" aria-label="Steps"></div>
  <p class="fsline" id="pb-fsline"></p>

  <div class="card" id="pb-card">
    <h2><span id="pb-stepNum"></span><b id="pb-stepTitle"></b></h2>
    <div class="youbox" id="pb-youbox" aria-live="polite"><div class="num" id="pb-youNum"></div><div><h3 id="pb-youLabel"></h3><p id="pb-youText"></p></div></div>
    <p class="all" id="pb-allText"></p>
    <p class="hint" id="pb-pickHint">Tap your number to see just your job.</p>
    <details id="pb-team" open><summary>What everyone does</summary><p id="pb-teamText"></p></details>
  </div>

  <div class="bar">
    <button id="pb-prev">Back</button>
    <button id="pb-run" class="runbtn"><svg viewBox="0 0 12 14" aria-hidden="true"><path id="pb-runIcon" d="M1 1l10 6-10 6z" fill="currentColor"/></svg><span id="pb-runLabel">Run play</span></button>
    <button id="pb-speed" class="speedbtn"><small>Speed</small><span id="pb-speedLabel">Normal</span></button>
    <button id="pb-next" class="next">Next</button>
    <p class="keys">Keyboard: arrow keys change step, space runs the play, 1 to 5 picks your number.</p>
  </div>

  <div class="sheet" id="pb-playSheet" role="dialog" aria-modal="true" aria-labelledby="pb-playSheetH"><div class="panel">
  <h2 id="pb-playSheetH">Plays</h2>
  <div class="types" id="pb-types"><button data-type="offense">Offense</button><button data-type="defense">Defense</button></div>
  <div class="plays" id="pb-plays"></div>
  <button class="close" data-close>Close</button>
</div></div>
</div>

<div class="sheet" id="pb-menuSheet" role="dialog" aria-modal="true" aria-labelledby="pb-menuSheetH"><div class="panel">
  <h2 id="pb-menuSheetH">Player names</h2>
  <p class="sub">Type who plays each spot. Saved on this phone only.</p>
  <div class="names" id="pb-nameInputs"></div>
  <h2 style="margin-top:18px">Key</h2>
  <div class="key">
    <div><svg viewBox="0 0 44 16"><path d="M2 8H36" stroke="#d5232b" stroke-width="3" stroke-linecap="round"/><path d="M30 3l8 5-8 5z" fill="#d5232b"/></svg>Cut / run</div>
    <div><svg viewBox="0 0 44 16"><path d="M2 8H36" stroke="#d5232b" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round"/><path d="M30 3l8 5-8 5z" fill="#d5232b"/></svg>Pass</div>
    <div><svg viewBox="0 0 44 16"><path d="M2 8c3-6 6 6 9 0s6 6 9 0 6 6 9 0 4 4 6 2" stroke="#d5232b" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M32 3l8 5-8 5z" fill="#d5232b"/></svg>Dribble</div>
    <div><svg viewBox="0 0 44 16"><path d="M2 8H36M36 2V14" stroke="#d5232b" stroke-width="3" stroke-linecap="round"/></svg>Screen</div>
    <div><svg viewBox="0 0 44 16"><path d="M14 2l10 12M24 2L14 14" stroke="#f0d9ad" stroke-width="3" stroke-linecap="round"/></svg>Zone defender</div>
    <div><svg viewBox="0 0 44 16"><circle cx="19" cy="8" r="6" fill="#ffb400" stroke="#fff" stroke-width="2"/></svg>You</div>
  </div>
  <button class="close" data-close>Done</button>
</div></div>
`;
