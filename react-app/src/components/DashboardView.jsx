export default function DashboardView({ hidden }) {
  return (
  <div className="view" id="view-dashboard" hidden={hidden}>
    <div className="dash">
      <aside className="dash-side" aria-label="Dashboard">
        <div className="dash-logo">
          <span className="dash-logo-mark" aria-hidden="true">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"></path>
              <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"></path>
            </svg>
          </span>
          <b>Saylient</b>
        </div>
        <div className="dash-workspace">
          <span className="dash-workspace-tile" aria-hidden="true">S</span>
          <span>
            <b>Saylient Workspace</b>
            <small>Free plan</small>
          </span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m8 9.5 4-4 4 4"></path>
            <path d="m8 14.5 4 4 4-4"></path>
          </svg>
        </div>
        <nav aria-label="Workspace">
          <p className="dash-nav-label">WORKSPACE</p>
          <ul className="dash-nav">
            <li className="is-active" aria-current="page">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="3" width="7" height="9" rx="1.5"></rect>
                <rect x="14" y="3" width="7" height="5" rx="1.5"></rect>
                <rect x="14" y="12" width="7" height="9" rx="1.5"></rect>
                <rect x="3" y="16" width="7" height="5" rx="1.5"></rect>
              </svg>
              Overview
            </li>
            <li>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z"></path>
              </svg>
              Suggestions
            </li>
            <li>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="3" width="7" height="7" rx="1.5"></rect>
                <rect x="14" y="3" width="7" height="7" rx="1.5"></rect>
                <rect x="3" y="14" width="7" height="7" rx="1.5"></rect>
                <rect x="14" y="14" width="7" height="7" rx="1.5"></rect>
              </svg>
              Platforms
            </li>
            <li>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 7V5a2 2 0 0 0-4 0v2H7a2 2 0 0 0-2 2v4H3a2 2 0 0 0 0 4h2v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-4z"></path>
              </svg>
              Extension
            </li>
          </ul>
        </nav>
        <nav aria-label="Manage">
          <p className="dash-nav-label">MANAGE</p>
          <ul className="dash-nav">
            <li>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="3.2"></circle>
                <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.51 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9c.24.6.86 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z"></path>
              </svg>
              Settings
            </li>
            <li>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                <path d="M12 17h.01"></path>
              </svg>
              Help
            </li>
          </ul>
        </nav>
        <div className="dash-side-spacer"></div>
        <div className="dash-help">
          <b>Need a hand?</b>
          <p>Guides for tones, platforms and the browser extension.</p>
          <span>Visit help center →</span>
        </div>
        <div className="dash-user">
          <span className="dash-avatar" aria-hidden="true">A</span>
          <span>
            <b>Arsalan</b>
            <small>Student</small>
          </span>
          <span className="dash-dots" aria-hidden="true">…</span>
        </div>
      </aside>
      <div className="dash-main">
        <div className="dash-main-inner">
          <div className="dash-head">
            <div>
              <div className="dash-date-row">
                <span className="dash-date">Thursday, 10 December 2026</span>
                <span className="dash-demo-badge">
                  <i aria-hidden="true"></i>
                  Demo data
                </span>
              </div>
              <h1>Good evening, Arsalan</h1>
            </div>
            <div className="dash-head-actions" aria-hidden="true">
              <span className="dash-icon-btn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="7"></circle>
                  <path d="m20.5 20.5-4.6-4.6"></path>
                </svg>
              </span>
              <span className="dash-icon-btn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                </svg>
                <i className="dash-dot"></i>
              </span>
              <span className="dash-head-divider"></span>
              <span className="dash-head-user">
                <span className="dash-avatar">A</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m6 9 6 6 6-6"></path>
                </svg>
              </span>
            </div>
          </div>
          <div className="dash-subrow">
            <p>Here's what Saylient did for your messages today.</p>
            <div className="dash-sub-actions" aria-hidden="true">
              <span className="dash-pill-btn">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3v12"></path>
                  <path d="m7 11 5 5 5-5"></path>
                  <path d="M4 21h16"></path>
                </svg>
                Export report
              </span>
              <span className="dash-pill-btn">
                Last 30 days
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m6 9 6 6 6-6"></path>
                </svg>
              </span>
            </div>
          </div>
          <div className="dash-kpis">
            <article className="dash-card dash-kpi">
              <div className="dash-kpi-top">
                <span className="dash-kpi-tile t-blue" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9"></path>
                    <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"></path>
                  </svg>
                </span>
                <span className="dash-trend up">↑ 12.4%</span>
              </div>
              <div className="dash-kpi-num">128</div>
              <div className="dash-kpi-label">Replies polished</div>
            </article>
            <article className="dash-card dash-kpi">
              <div className="dash-kpi-top">
                <span className="dash-kpi-tile t-orange" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="7" height="7" rx="1.5"></rect>
                    <rect x="14" y="3" width="7" height="7" rx="1.5"></rect>
                    <rect x="3" y="14" width="7" height="7" rx="1.5"></rect>
                    <rect x="14" y="14" width="7" height="7" rx="1.5"></rect>
                  </svg>
                </span>
                <span className="dash-trend up">↑ 2</span>
              </div>
              <div className="dash-kpi-num">14</div>
              <div className="dash-kpi-label">Platforms connected</div>
            </article>
            <article className="dash-card dash-kpi">
              <div className="dash-kpi-top">
                <span className="dash-kpi-tile t-green" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 6H3"></path>
                    <path d="M15 12H3"></path>
                    <path d="M17 18H3"></path>
                  </svg>
                </span>
                <span className="dash-trend up">↑ 4 of 4</span>
              </div>
              <div className="dash-kpi-num">4</div>
              <div className="dash-kpi-label">Tones used</div>
            </article>
            <article className="dash-card dash-kpi">
              <div className="dash-kpi-top">
                <span className="dash-kpi-tile t-amber" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                  </svg>
                </span>
                <span className="dash-trend down">↓ 1.8%</span>
              </div>
              <div className="dash-kpi-num">92</div>
              <div className="dash-kpi-label">Avg. reply score</div>
            </article>
          </div>
          <div className="dash-charts">
            <article className="dash-card dash-chart-card">
              <div className="dash-chart-head">
                <div>
                  <h2>Replies overview</h2>
                  <p>Polished replies per month</p>
                </div>
                <span className="dash-chart-chip">May – Oct</span>
              </div>
              <svg className="dash-area-chart" viewBox="0 0 640 262" role="img" aria-label="Demo chart: polished replies rose from 42 in May to 104 in October">
                <path className="dash-area-fill" d="M56 151 L162 128 L267 138 L373 105 L478 84 L584 63 L584 212 L56 212 Z"></path>
                <polyline className="dash-area-line" points="56,151 162,128 267,138 373,105 478,84 584,63"></polyline>
                <circle className="dash-area-dot" cx="56" cy="151" r="4.5"></circle>
                <circle className="dash-area-dot" cx="162" cy="128" r="4.5"></circle>
                <circle className="dash-area-dot" cx="267" cy="138" r="4.5"></circle>
                <circle className="dash-area-dot" cx="373" cy="105" r="4.5"></circle>
                <circle className="dash-area-dot" cx="478" cy="84" r="4.5"></circle>
                <circle className="dash-area-dot" cx="584" cy="63" r="4.5"></circle>
                <text className="dash-chart-value" x="56" y="136" textAnchor="middle">42</text>
                <text className="dash-chart-value" x="162" y="113" textAnchor="middle">58</text>
                <text className="dash-chart-value" x="267" y="123" textAnchor="middle">51</text>
                <text className="dash-chart-value" x="373" y="90" textAnchor="middle">74</text>
                <text className="dash-chart-value" x="478" y="69" textAnchor="middle">89</text>
                <text className="dash-chart-value" x="584" y="48" textAnchor="middle">104</text>
                <text className="dash-chart-month" x="56" y="240" textAnchor="middle">May</text>
                <text className="dash-chart-month" x="162" y="240" textAnchor="middle">Jun</text>
                <text className="dash-chart-month" x="267" y="240" textAnchor="middle">Jul</text>
                <text className="dash-chart-month" x="373" y="240" textAnchor="middle">Aug</text>
                <text className="dash-chart-month" x="478" y="240" textAnchor="middle">Sep</text>
                <text className="dash-chart-month" x="584" y="240" textAnchor="middle">Oct</text>
              </svg>
            </article>
            <article className="dash-card dash-chart-card">
              <div className="dash-chart-head">
                <div>
                  <h2>Tone usage</h2>
                  <p>Share of polished replies</p>
                </div>
              </div>
              <div className="dash-bars" role="img" aria-label="Demo chart: Polite 46 percent, Friendly 28 percent, Firm 16 percent, Short 10 percent">
                <div className="dash-bar-col">
                  <span className="dash-bar-value">46%</span>
                  <span className="dash-bar b-polite" style={{height: "150px"}}></span>
                  <span className="dash-bar-label">Polite</span>
                </div>
                <div className="dash-bar-col">
                  <span className="dash-bar-value">28%</span>
                  <span className="dash-bar b-friendly" style={{height: "92px"}}></span>
                  <span className="dash-bar-label">Friendly</span>
                </div>
                <div className="dash-bar-col">
                  <span className="dash-bar-value">16%</span>
                  <span className="dash-bar b-firm" style={{height: "54px"}}></span>
                  <span className="dash-bar-label">Firm</span>
                </div>
                <div className="dash-bar-col">
                  <span className="dash-bar-value">10%</span>
                  <span className="dash-bar b-short" style={{height: "36px"}}></span>
                  <span className="dash-bar-label">Short</span>
                </div>
              </div>
            </article>
          </div>
          <article className="dash-card dash-table-card">
            <div className="dash-chart-head">
              <div>
                <h2>Recent suggestions</h2>
                <p>Latest polished replies across your platforms</p>
              </div>
            </div>
            <div className="dash-table-wrap">
              <table className="dash-table">
                <thead>
                  <tr>
                    <th scope="col">Suggestion</th>
                    <th scope="col">Tone</th>
                    <th scope="col">Score</th>
                    <th scope="col">Time</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <div className="dash-sugg">
                        <span className="dash-sugg-tile" aria-hidden="true">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <rect x="3" y="5.5" width="18" height="13" rx="2"></rect>
                            <path d="m3.5 7 8.5 6 8.5-6"></path>
                          </svg>
                        </span>
                        <span className="dash-sugg-text">
                          <b>Gmail</b>
                          <span>Thanks for sharing the update. I'll review it and get back to you by tomorrow.</span>
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="dash-tone-pill t-polite">Polite</span>
                    </td>
                    <td>
                      <span className="dash-score">94</span>
                    </td>
                    <td className="dash-time">10 min ago</td>
                  </tr>
                  <tr>
                    <td>
                      <div className="dash-sugg">
                        <span className="dash-sugg-tile" aria-hidden="true">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5z"></path>
                            <path d="M9.1 8.4c-.2 3.4 2.6 6.2 6 6l.6-2-2.6-1.1-1 1a5.8 5.8 0 0 1-2.4-2.4l1-1-1.1-2.6z"></path>
                          </svg>
                        </span>
                        <span className="dash-sugg-text">
                          <b>WhatsApp</b>
                          <span>Sounds good — see you at 6. Let me know if anything changes!</span>
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="dash-tone-pill t-friendly">Friendly</span>
                    </td>
                    <td>
                      <span className="dash-score">91</span>
                    </td>
                    <td className="dash-time">42 min ago</td>
                  </tr>
                  <tr>
                    <td>
                      <div className="dash-sugg">
                        <span className="dash-sugg-tile" aria-hidden="true">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M6.5 10.5V18"></path>
                            <path d="M6.5 6.5h.01"></path>
                            <path d="M11 18v-7.5"></path>
                            <path d="M11 14c0-1.9 1.3-3.5 3.2-3.5S17.5 12.1 17.5 14v4"></path>
                          </svg>
                        </span>
                        <span className="dash-sugg-text">
                          <b>LinkedIn</b>
                          <span>Thank you for reaching out. I'd be glad to discuss this further next week.</span>
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="dash-tone-pill t-polite">Polite</span>
                    </td>
                    <td>
                      <span className="dash-score">96</span>
                    </td>
                    <td className="dash-time">1 hr ago</td>
                  </tr>
                  <tr>
                    <td>
                      <div className="dash-sugg">
                        <span className="dash-sugg-tile" aria-hidden="true">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M4.5 4.5V12a5.5 5.5 0 0 0 11 0V4.5"></path>
                            <path d="M19 12.5v-7"></path>
                            <path d="m16.3 7.7 2.7-2.7 2.7 2.7"></path>
                          </svg>
                        </span>
                        <span className="dash-sugg-text">
                          <b>Upwork</b>
                          <span>I can deliver the first draft by Friday and will keep you posted.</span>
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="dash-tone-pill t-short">Short</span>
                    </td>
                    <td>
                      <span className="dash-score">88</span>
                    </td>
                    <td className="dash-time">3 hrs ago</td>
                  </tr>
                  <tr>
                    <td>
                      <div className="dash-sugg">
                        <span className="dash-sugg-tile" aria-hidden="true">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M10.2 3.5 8.7 20.5"></path>
                            <path d="M16.2 3.5l-1.5 17"></path>
                            <path d="M4 9.2h16.5"></path>
                            <path d="M3.5 14.8H20"></path>
                          </svg>
                        </span>
                        <span className="dash-sugg-text">
                          <b>Slack</b>
                          <span>Please share the final file today so we can close this out.</span>
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="dash-tone-pill t-firm">Firm</span>
                    </td>
                    <td>
                      <span className="dash-score">90</span>
                    </td>
                    <td className="dash-time">Yesterday</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </article>
        </div>
      </div>
    </div>
  </div>
  );
}
