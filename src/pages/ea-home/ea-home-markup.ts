/* Entrepreneur Awards homepage markup. Edit text here; ea-home.ts injects it and runs the motion. */
export const EA_HOME_MARKUP = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <defs>
    <symbol id="drop-flat" viewBox="0 0 100 130"><path d="M50 4C50 4 12 52 12 84a38 38 0 0 0 76 0C88 52 50 4 50 4Z"/></symbol>
    <symbol id="seal" viewBox="0 0 200 200">
      <circle cx="100" cy="100" r="98" fill="#FFFFFF"/>
      <circle cx="100" cy="100" r="97" fill="none" stroke="#C9D6EA" stroke-width="2"/>
      <circle cx="100" cy="100" r="83" fill="none" stroke="#1F6FDB" stroke-width="1.6"/>
      <circle cx="100" cy="100" r="58" fill="none" stroke="#E2E8F0" stroke-width="1"/>
      <path id="sealArc" d="M30,100 a70,70 0 1,1 140,0" fill="none"/>
      <text font-family="Inter, Arial, sans-serif" font-size="12.5" font-weight="600" letter-spacing="3" fill="#0B1220"><textPath href="#sealArc" startOffset="50%" text-anchor="middle">ENTREPRENEUR AWARDS</textPath></text>
      <use href="#drop-flat" x="84" y="64" width="32" height="42" fill="#1F6FDB"/>
      <text x="100" y="128" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700" letter-spacing="2.6" fill="#0B1220">WINNER</text>
      <text x="100" y="146" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="10.5" letter-spacing="2" fill="#62748E">2026</text>
    </symbol>
  </defs>
</svg>

<div class="ea-splash" id="splash" aria-hidden="true">
  <img class="ea-splash-drop" src="/awards/drop1.webp" alt="">
  <span class="ea-ripple"></span><span class="ea-ripple"></span><span class="ea-ripple"></span>
</div>

<header class="ea-site-header ea-on-blue" id="siteHeader">
  <div class="ea-container">
    <a class="ea-brand" href="#top"><img src="/awards/drop0.webp" alt="">Entrepreneur Awards</a>
    <nav class="ea-nav" aria-label="Main">
      <a href="#how">How it works</a>
      <a href="#criteria">Judging</a>
      <a href="#faq">FAQ</a>
      <a class="ea-btn-small" href="#enter">Start your entry</a>
    </nav>
  </div>
</header>

<main id="top">
  <!-- Stage: blue hero with the category switcher, then the founder statement -->
  <section class="ea-stage" id="stage" aria-labelledby="hero-h">
    <div class="ea-stage-sticky" id="stageSticky">
      <div class="ea-sbg ea-sbg-a"></div>
      <div class="ea-sbg ea-sbg-b" id="sbgB"></div>
      <div class="ea-sbg ea-spot"></div>
      <img class="ea-float ea-f-c" id="fC" src="/awards/dropw2.webp" alt="" aria-hidden="true">
      <div class="ea-glass" id="award" aria-hidden="true"><img src="/awards/award-hero.webp" alt=""><img class="ea-aw-st" id="awSt" src="/awards/award-st.webp" alt=""><span class="ea-glint" id="glint"></span></div>
      <img class="ea-float ea-f-a" id="fA" src="/awards/dropw0.webp" alt="" aria-hidden="true">
      <img class="ea-float ea-f-b" id="fB" src="/awards/dropw1.webp" alt="" aria-hidden="true">

      <div class="ea-hero-left" id="heroLeft">
        <div class="ea-lead-in" id="leadIn" aria-hidden="true">An award for</div>
        <div class="ea-giant-wrap" id="giantWrap" aria-hidden="true"><div class="ea-giant" id="giant">Growth.</div></div>
        <h1 id="hero-h" class="ea-split-me">For founders, judged on what you built.</h1>
        <p>Enter in one or more of six categories. Every entry is read against three published criteria, and every entrant hears back within five business days.</p>
        <div class="ea-hero-actions">
          <a class="ea-btn ea-btn-white" href="#enter">Start your entry →</a>
          <a class="ea-link-quiet" href="#criteria">How it’s judged</a>
        </div>
      </div>

      <div class="ea-hero-right" id="heroRight">
        <div class="ea-cat-card" id="catCard">
          <div class="ea-cc-top"><span class="ea-cc-mark"><svg viewBox="0 0 100 130" aria-hidden="true"><use href="#drop-flat"/></svg>Entrepreneur Awards</span><span class="ea-cc-count"><b id="ccNum">01</b> / 06</span></div>
          <div class="ea-cc-body" id="ccBody" aria-live="polite">
            <h2 id="ccTitle">Business Growth</h2>
            <p id="ccLine">Your business is measurably larger than a year ago, with at least two years of trading.</p>
          </div>
          <div class="ea-cc-nav"><span class="ea-cc-bar"><i id="ccBar"></i></span></div>
        </div>
      </div>

      <div class="ea-strip" id="strip">
        <svg class="ea-wave" viewBox="0 0 1440 22" preserveAspectRatio="none" aria-hidden="true"><path id="wavePath" d="M0 22 L0 12 Q 180 0 360 12 T 720 12 T 1080 12 T 1440 12 L1440 22 Z" fill="#FFFFFF"/></svg>
        <div class="ea-container">
          <span class="ea-strip-label">As seen in</span>
          <ul aria-label="As seen in">
            <li>Vanity Fair</li><li>Variety</li><li>Fast Company</li><li>L’Officiel</li><li>Forbes</li>
          </ul>
        </div>
      </div>

      <div class="ea-statement" id="statement">
        <div class="ea-container ea-statement-grid">
          <div class="ea-st-copy">
            <h2 class="ea-st-h ea-split-me" id="st-h">Some awards go to companies. <span class="ea-hl">This one goes to the founder.</span></h2>
            <ul class="ea-st-list">
              <li class="ea-st-item" style="--i:0"><span class="ea-ico"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg></span><div><h3>Recognition in your name</h3><p>It is awarded to you, so it stays with you into whatever you build next.</p></div></li>
              <li class="ea-st-item" style="--i:1"><span class="ea-ico"><svg viewBox="0 0 24 24"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3Z"/><path d="M9 12l2 2 4-4"/></svg></span><div><h3>Judged, not bought</h3><p>The entry fee covers review. It does not buy a win, and most entries are not selected.</p></div></li>
              <li class="ea-st-item" style="--i:2"><span class="ea-ico"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span><div><h3>An answer either way</h3><p>A decision within five business days, with the reason.</p></div></li>
            </ul>
            <div class="ea-st-cta"><a class="ea-btn ea-btn-white" href="#enter">Start your entry →</a></div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Journey: a droplet travels the four steps -->
  <section class="ea-journey" id="how" aria-labelledby="how-h">
    <div class="ea-container">
      <div class="ea-head ea-center"><h2 class="ea-h2 ea-split-me" id="how-h">From entry to decision, in four steps.</h2></div>
      <div class="ea-track" id="track">
        <svg class="ea-path" id="pathSvg" aria-hidden="true"><path class="ea-base" id="pathBase"/><path class="ea-done" id="pathDone"/></svg>
        <img class="ea-traveller" id="traveller" src="/awards/drop0.webp" alt="" aria-hidden="true">
        <ol class="ea-steps" id="steps" style="list-style:none;margin:0;padding:0">
          <li class="ea-step"><span class="ea-sn">1</span><div><h3>Tell us what you built</h3><p>About you and your achievement. Around five minutes, and plain answers are fine.</p></div></li>
          <li class="ea-step"><span class="ea-sn">2</span><div><h3>Choose your categories</h3><p>One or several. You pay the one-time entry fee at the end of the form.</p></div></li>
          <li class="ea-step"><span class="ea-sn">3</span><div><h3>The panel reads it</h3><p>Your entry is assessed against three published criteria: originality, traction and a standout achievement.</p></div></li>
          <li class="ea-step"><span class="ea-sn">4</span><div><h3>You hear back</h3><p>Selected or not, you get the decision and the panel’s reason within five business days.</p></div></li>
        </ol>
      </div>
    </div>
  </section>

  <!-- 2. Winner kit -->
  <section class="ea-kit" id="kit" aria-labelledby="kit-h">
    <div class="ea-kit-sticky">
      <div class="ea-container ea-kit-grid">
        <div class="ea-kit-copy">
          <div class="ea-kit-giant ea-letters-me" aria-hidden="true">Yours.</div>
          <div class="ea-head" style="margin-bottom:0">
            <h2 class="ea-h2 ea-split-me" id="kit-h">If you’re selected, this is what arrives.</h2>
            <p class="ea-intro">Six files, personalised with your name, arrive by email with the written record of your assessment.</p>
          </div>
          <ul class="ea-kit-list" id="kitList">
            <li data-a="5">Winner badge</li>
            <li data-a="0">LinkedIn banner</li>
            <li data-a="1">Square social post</li>
            <li data-a="3">Story graphic</li>
            <li data-a="4">Email signature</li>
            <li data-a="2">Digital certificate</li>
          </ul>
        </div>
        <div class="ea-board" id="board" aria-hidden="true">
          <figure class="ea-asset ea-a-banner" data-from="-0.55,-0.32,-12" data-rot="-1.2"><div class="ea-bn">
            <div class="ea-k"><span class="ea-brand"><svg viewBox="0 0 100 130"><use href="#drop-flat"/></svg>Entrepreneur Awards</span><strong>2026 Winner</strong></div>
            <div class="ea-who"><b>Your Name</b><span>Founder, Your Company</span></div>
          </div></figure>
          <figure class="ea-asset ea-a-square" data-from="-0.62,0.12,14" data-rot="1.4"><div class="ea-sq">
            <span class="ea-brand"><svg viewBox="0 0 100 130"><use href="#drop-flat"/></svg>Entrepreneur Awards</span>
            <strong>Winner<small>2026</small></strong>
            <span class="ea-who">Your Name</span>
          </div></figure>
          <figure class="ea-asset ea-a-cert" data-from="0.05,0.62,-9" data-rot="-0.8"><div class="ea-ce"><div class="ea-in">
            <svg viewBox="0 0 100 130"><use href="#drop-flat"/></svg><span class="ea-t1">Entrepreneur Awards</span><span class="ea-t2">Awarded to</span><span class="ea-nm">Your Name</span><span class="ea-t3">2026 Winner</span><span class="ea-sig"><i></i><i></i></span>
          </div></div></figure>
          <figure class="ea-asset ea-a-story" data-from="0.6,-0.22,11" data-rot="1.2"><div class="ea-stg">
            <span class="ea-brand"><svg viewBox="0 0 100 130"><use href="#drop-flat"/></svg>Entrepreneur Awards</span>
            <strong>Selected<em>.</em></strong>
            <span class="ea-yr">2026 Winner</span>
            <img class="ea-dropi" src="/awards/drop1.webp" alt="">
            <span class="ea-who"><b>Your Name</b><span>Founder, Your Company</span></span>
          </div></figure>
          <figure class="ea-asset ea-a-sig" data-from="-0.3,0.55,7" data-rot="0"><div class="ea-sg">
            <span class="ea-av">YN</span><span class="ea-who"><b>Your Name</b><span>Founder, Your Company</span></span><span class="ea-bar"></span>
            <span class="ea-bd"><svg viewBox="0 0 100 130"><use href="#drop-flat"/></svg><span>Entrepreneur Awards<em>2026 Winner</em></span></span>
          </div></figure>
          <figure class="ea-asset ea-a-seal" data-from="0.42,0.45,-40" data-rot="-6"><div><svg viewBox="0 0 200 200"><use href="#seal"/></svg></div></figure>
        </div>
      </div>
    </div>
  </section>


  <!-- 5. Criteria -->
  <section class="ea-crit-sec" id="criteria" aria-labelledby="crit-h">
    <div class="ea-container ea-crit-grid">
      <div class="ea-crit-side">
        <div class="ea-head"><h2 class="ea-h2 ea-split-me" id="crit-h">The three criteria.</h2><p class="ea-intro">Every entry is read against these three, in this order.</p></div>
        <a class="ea-btn-outline" href="#enter">Start your entry →</a>
      </div>
      <div class="ea-crit-stack" id="critStack">
        <article class="ea-ccard" style="--i:0"><span class="ea-cnum" aria-hidden="true">1</span><div><h3>Originality</h3><p>What you’re building, why it matters and what makes your approach your own.</p></div><svg class="ea-cglyph" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 6v10M32 48v10M6 32h10M48 32h10M14 14l7 7M43 43l7 7M50 14l-7 7M21 43l-7 7"/><circle cx="32" cy="32" r="8"/></svg></article>
        <article class="ea-ccard" style="--i:1"><span class="ea-cnum" aria-hidden="true">2</span><div><h3>Traction</h3><p>Real progress against your own goals: revenue, customers, adoption or results for the people you serve.</p></div><svg class="ea-cglyph" viewBox="0 0 64 64" aria-hidden="true"><path d="M6 52l16-16 10 8 24-26"/><path d="M42 18h14v14"/></svg></article>
        <article class="ea-ccard" style="--i:2"><span class="ea-cnum" aria-hidden="true">3</span><div><h3>A standout achievement</h3><p>One thing you did that most people would call hard, told in detail.</p></div><svg class="ea-cglyph" viewBox="0 0 64 64" aria-hidden="true"><path d="M4 56l18-30 10 14 8-10 20 26Z"/><path d="M40 30V8l12 5-12 5"/></svg></article>
      </div>
    </div>
  </section>


  <!-- 4. Numbers and ribbons -->
  <section class="ea-numbers" aria-labelledby="num-h">
    <div class="ea-container">
      <h2 class="ea-num-h ea-head-solo ea-split-me" id="num-h">The record so far.</h2>
      <div class="ea-stats" id="stats" data-rv>
        <div class="ea-stat"><span class="ea-stat-num">389+</span><span class="ea-stat-label">Awards given</span></div>
        <div class="ea-stat"><span class="ea-stat-num">250</span><span class="ea-stat-label">Founders recognised</span></div>
        <div class="ea-stat"><span class="ea-stat-num">13</span><span class="ea-stat-label">Countries with winners</span></div>
      </div>
    </div>
    <div class="ea-ribbons" aria-hidden="true">
      <div class="ea-ribbon ea-r1"><div class="ea-rtrack" id="rib1"></div></div>
      <div class="ea-ribbon ea-r2"><div class="ea-rtrack" id="rib2"></div></div>
    </div>
  </section>


  <!-- 7. What this award does not do -->
  <section class="ea-dark" aria-labelledby="dark-h">
    <div class="ea-dark-glow"></div>
    <img class="ea-dark-glass" src="/awards/award-navy.webp" alt="" aria-hidden="true">
    <div class="ea-container">
      <div class="ea-head"><h2 class="ea-h2 ea-split-me" id="dark-h">What this award does not do.</h2><p class="ea-intro">Two things to know before you enter.</p></div>
      <div class="ea-nots" data-rv>
        <div class="ea-not"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="17"/><path d="M28.5 18.5c-1-1.6-2.6-2.3-4.5-2.3-2.6 0-4.4 1.4-4.4 3.4 0 4.8 9.4 2.6 9.4 7.8 0 2.1-2 3.6-4.8 3.6-2.1 0-3.9-.9-5-2.6M24 13.5v3M24 31v3"/><path d="M8 40L40 8"/></svg><div><h3>No shortlist fee</h3><p>The entry fee covers review and administration. Nothing is charged to be shortlisted, and if you’re selected, your winner kit is included.</p></div></div>
        <div class="ea-not"><svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="12" width="34" height="24" rx="4"/><circle cx="17" cy="23" r="4"/><path d="M12 31c1.2-2.4 2.9-3.6 5-3.6s3.8 1.2 5 3.6M27 21h9M27 26h6"/><path d="M8 40L40 8"/></svg><div><h3>No membership</h3><p>The award is not a club or network you join. It is a single, dated recognition with no recurring commitment.</p></div></div>
      </div>
    </div>
  </section>


  <!-- 8. Enter -->
  <section class="ea-enter" id="enter" aria-labelledby="enter-h">
    <div class="ea-enter-bg"></div>
    <div class="ea-container ea-enter-grid">
      <div class="ea-enter-trophy" id="enterTrophy" aria-hidden="true">
        <div class="ea-et" id="etA"><img src="/awards/award-grey.webp" alt=""><img class="ea-refl" src="/awards/award-grey.webp" alt=""></div>
      </div>
      <div class="ea-enter-main">
        <div class="ea-head"><h2 class="ea-h2 ea-split-me" id="enter-h">Enter the Awards.</h2><p class="ea-intro">Four short steps, around five minutes. Plain answers are fine.</p></div>
        <div class="ea-form-col" data-rv><div id="ea-entry-form-slot"></div></div>
      </div>
    </div>
  </section>



  <!-- FAQ -->
  <section class="ea-faq" id="faq" aria-labelledby="faq-h">
    <div class="ea-container ea-faq-grid">
      <div>
        <div class="ea-head" style="margin-bottom:24px"><h2 class="ea-h2 ea-split-me" id="faq-h">Questions founders ask.</h2></div>
        <div class="ea-ask"><span>Something else?</span><a href="mailto:hello@entrepreneurawards.co">hello@entrepreneurawards.co</a><span>We reply to email within one business day.</span></div>
      </div>
      <div class="ea-qas" data-rv>
        <details class="ea-qa"><summary>Does paying the entry fee improve my chances?<i></i></summary><div class="ea-ans"><p>No. The fee covers review and administration. Payment does not buy a win, and most entries are not selected.</p></div></details>
        <details class="ea-qa"><summary>How long until I hear back?<i></i></summary><div class="ea-ans"><p>We reply to every entry within five business days, either way, with the reason for the decision.</p></div></details>
        <details class="ea-qa"><summary>What are the categories?<i></i></summary><div class="ea-ans"><ul class="ea-ans-list"><li><b>Business Growth.</b> Your business is measurably larger than a year ago, with at least two years of trading.</li><li><b>Innovation.</b> Something you introduced works better than the alternative, and it’s already in use.</li><li><b>Business Turnaround.</b> You brought a struggling business back to stronger performance.</li><li><b>Workplace.</b> A better place to work, with proof that people stay. For teams of five or more.</li><li><b>Social or Environmental Impact.</b> A measurable benefit for people, a community or the environment.</li><li><b>New Business.</b> You started trading within the last three years and have paying customers.</li></ul><p>Enter every one that fits what you did. Each is judged on its own, and you choose them at step 2 of the entry form.</p></div></details>
        <details class="ea-qa"><summary>Is the award given to me or to my company?<i></i></summary><div class="ea-ans"><p>To you. It is awarded to the founder, so it stays with you whatever you build next.</p></div></details>
        <details class="ea-qa"><summary>What do winners receive?<i></i></summary><div class="ea-ans"><p>A winner badge, a LinkedIn banner, a square social post, a story graphic, an email signature and a digital certificate, plus the written record of your assessment.</p></div></details>
        <details class="ea-qa"><summary>Is this a membership?<i></i></summary><div class="ea-ans"><p>No. It is a single, dated recognition with no recurring commitment.</p></div></details>
      </div>
    </div>
  </section>
</main>

<footer class="ea-site-footer">
  <div class="ea-container">
    <div class="ea-foot-mark ea-letters-me" aria-hidden="true">Entrepreneur Awards</div>
    <div class="ea-foot-row">
      <div class="ea-foot-links"><a href="#how">How it works</a><a href="#criteria">Judging</a><a href="#faq">FAQ</a><a href="/terms-and-conditions">Terms and Conditions</a></div>
      <p>Entrepreneur Awards. All rights reserved.</p>
    </div>
  </div>
</footer>

`;
