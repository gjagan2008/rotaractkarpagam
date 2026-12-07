/* ==========================================================================
   HOME PAGE DYNAMIC HYDRATION
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  const { request, escapeHtml, formatDate } = window.RKCE_API;
  const { renderVisualMedia } = window.RKCE_UI;
  const { OFFICIAL_CLUB } = window.RKCE_CONFIG;

  const eventsGrid = document.getElementById('homeEventsGrid');
  const projectsGrid = document.getElementById('homeProjectsGrid');
  const teamGrid = document.getElementById('homeTeamGrid');
  const galleryGrid = document.getElementById('homeGalleryGrid');
  const achievementsGrid = document.getElementById('homeAchievementsGrid');

  const renderEvents = (events) => {
    if (!eventsGrid) return;
    if (!events.length) {
      eventsGrid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>No upcoming events listed yet</h3><p>Administrators can add upcoming events from the Admin Dashboard.</p></div>`;
      return;
    }

    eventsGrid.innerHTML = events
      .slice(0, 3)
      .map(
        (ev) => `
        <article class="card">
          <div class="card-media">
            ${renderVisualMedia(ev.imageUrl, ev.title, ev.title)}
          </div>
          <div class="card-body">
            <div class="card-meta">
              <span class="badge badge-burgundy">${escapeHtml(ev.category)}</span>
              ${ev.isPlaceholder ? '<span class="badge badge-placeholder">Editable Placeholder</span>' : ''}
            </div>
            <h3 class="card-title">${escapeHtml(ev.title)}</h3>
            <p class="card-text">${escapeHtml(ev.shortSummary)}</p>
            <p style="font-size:0.84rem;color:var(--text-muted);margin-bottom:0;">
              <strong>Date:</strong> ${escapeHtml(ev.displayDate || formatDate(ev.eventDate))}<br />
              <strong>Venue:</strong> ${escapeHtml(ev.venue)}
            </p>
            <div class="card-footer">
              <a href="event-details.html?slug=${encodeURIComponent(ev.slug || ev._id)}" class="btn btn-primary btn-sm">View Details &amp; Register</a>
            </div>
          </div>
        </article>`
      )
      .join('');
  };

  const renderProjects = (projects) => {
    if (!projectsGrid) return;
    if (!projects.length) {
      projectsGrid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>Projects coming soon</h3><p>Editable placeholder — add community service projects via the Admin Dashboard.</p></div>`;
      return;
    }

    projectsGrid.innerHTML = projects
      .slice(0, 3)
      .map(
        (proj) => `
        <article class="card">
          <div class="card-media">
            ${renderVisualMedia(proj.imageUrl, proj.title, proj.title)}
          </div>
          <div class="card-body">
            <div class="card-meta">
              <span class="badge badge-champagne">${escapeHtml(proj.category)}</span>
              ${proj.isPlaceholder ? '<span class="badge badge-placeholder">Editable Placeholder</span>' : ''}
            </div>
            <h3 class="card-title">${escapeHtml(proj.title)}</h3>
            <p class="card-text">${escapeHtml(proj.shortDescription)}</p>
            <div class="card-footer">
              <a href="project-details.html?slug=${encodeURIComponent(proj.slug || proj._id)}" class="btn btn-secondary btn-sm">Explore Project</a>
            </div>
          </div>
        </article>`
      )
      .join('');
  };

  const renderTeam = (members) => {
    if (!teamGrid) return;
    teamGrid.innerHTML = members
      .slice(0, 4)
      .map(
        (m) => `
        <article class="card team-card">
          <div class="card-media">
            ${renderVisualMedia(m.photoUrl, m.name, `${m.name} — ${m.role}`)}
          </div>
          <div class="card-body">
            <p class="team-role">${escapeHtml(m.role)}</p>
            <h3 class="card-title">${escapeHtml(m.name)}</h3>
            <p class="card-text" style="margin-bottom:0;">${escapeHtml(m.bio)}</p>
          </div>
        </article>`
      )
      .join('');
  };

  const renderGallery = (items) => {
    if (!galleryGrid) return;
    if (!items.length) {
      galleryGrid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>Gallery awaiting club photography</h3><p>Administrators can upload verified event photographs via the Admin Dashboard.</p></div>`;
      return;
    }

    galleryGrid.innerHTML = items
      .slice(0, 3)
      .map(
        (item) => `
        <article class="card">
          <div class="card-media">
            ${renderVisualMedia(item.imageUrl, item.title, item.title)}
          </div>
          <div class="card-body">
            <div class="card-meta">
              <span class="badge badge-rose">${escapeHtml(item.category)}</span>
              ${item.isPlaceholder ? '<span class="badge badge-placeholder">Editable Placeholder</span>' : ''}
            </div>
            <h3 class="card-title">${escapeHtml(item.title)}</h3>
            <p class="card-text" style="margin-bottom:0;">${escapeHtml(item.caption)}</p>
          </div>
        </article>`
      )
      .join('');
  };

  const renderAchievements = (items) => {
    if (!achievementsGrid) return;
    if (!items.length) {
      achievementsGrid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>Achievements &amp; Milestones</h3><p>Verified club awards and milestones published by admins appear here.</p></div>`;
      return;
    }

    achievementsGrid.innerHTML = items
      .slice(0, 2)
      .map(
        (ach) => `
        <article class="card">
          <div class="card-body">
            <div class="card-meta">
              <span class="badge badge-burgundy">${escapeHtml(ach.year)}</span>
              <span class="badge badge-champagne">${escapeHtml(ach.category)}</span>
              ${ach.isPlaceholder ? '<span class="badge badge-placeholder">Editable Placeholder</span>' : ''}
            </div>
            <h3 class="card-title">${escapeHtml(ach.title)}</h3>
            <p class="card-text">${escapeHtml(ach.description)}</p>
            ${ach.awardedBy ? `<p style="font-size:0.84rem;color:var(--text-muted);margin-bottom:0;"><strong>Issued / Recognized By:</strong> ${escapeHtml(ach.awardedBy)}</p>` : ''}
          </div>
        </article>`
      )
      .join('');
  };

  // Load dynamic data concurrently with verified offline fallbacks (never fabricated)
  const [eventsRes, projectsRes, teamRes, galleryRes, achievementsRes] =
    await Promise.allSettled([
      request('/events?status=upcoming'),
      request('/projects'),
      request('/team'),
      request('/gallery'),
      request('/achievements'),
    ]);

  renderEvents(
    eventsRes.status === 'fulfilled'
      ? eventsRes.value.data || []
      : [
          {
            _id: 'installation-2026',
            slug: '5th-installation-ceremony-the-big-bang-theory',
            title: '5th Installation Ceremony — The Big Bang Theory',
            category: 'Installation',
            shortSummary:
              'Official 5th Installation Ceremony of the Rotaract Club of KCE under the 2026–2027 theme "Multiverse of Stardom".',
            displayDate: OFFICIAL_CLUB.installationDate,
            venue: 'Karpagam College of Engineering, Coimbatore',
            isPlaceholder: false,
          },
        ]
  );

  renderProjects(
    projectsRes.status === 'fulfilled'
      ? projectsRes.value.data || []
      : [
          {
            _id: 'placeholder-proj',
            slug: 'placeholder-community-outreach-initiative',
            title: '[Editable Placeholder] Community Outreach Initiative',
            category: 'Community Service',
            shortDescription:
              'Connect backend & MongoDB Atlas to load live projects managed from the Admin Dashboard.',
            isPlaceholder: true,
          },
        ]
  );

  renderTeam(
    teamRes.status === 'fulfilled' && (teamRes.value.data || []).length
      ? teamRes.value.data
      : OFFICIAL_CLUB.officeBearers
  );

  renderGallery(
    galleryRes.status === 'fulfilled'
      ? galleryRes.value.data || []
      : [
          {
            title: '[Placeholder] 5th Installation Ceremony Moments',
            category: 'Installation',
            caption:
              'Editable placeholder — upload verified event photography in the Admin Dashboard.',
            isPlaceholder: true,
          },
        ]
  );

  renderAchievements(
    achievementsRes.status === 'fulfilled'
      ? achievementsRes.value.data || []
      : [
          {
            title: '5th Installation Term — Multiverse of Stardom (2026–2027)',
            category: 'Club Milestone',
            year: '2026–2027',
            awardedBy: 'Rotaract Club of KCE & Rotary Club of Coimbatore Spectrum',
            description:
              'Marking the 5th Installation Ceremony on September 25, 2026 under the installation theme "The Big Bang Theory".',
            isPlaceholder: false,
          },
        ]
  );
});
