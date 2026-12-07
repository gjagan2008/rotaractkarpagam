/* ==========================================================================
   EVENTS LISTING PAGE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  const { request, escapeHtml, formatDate } = window.RKCE_API;
  const { renderVisualMedia, renderLoading, renderEmptyState } = window.RKCE_UI;

  const grid = document.getElementById('eventsGrid');
  const searchInput = document.getElementById('eventSearch');
  const statusPills = document.querySelectorAll('[data-status-filter]');
  const categorySelect = document.getElementById('eventCategoryFilter');

  let activeStatus = 'all';
  let activeCategory = 'all';
  let allEvents = [];

  const renderList = () => {
    const query = (searchInput?.value || '').trim().toLowerCase();
    const filtered = allEvents.filter((ev) => {
      const matchStatus = activeStatus === 'all' || ev.status === activeStatus;
      const matchCategory =
        activeCategory === 'all' || ev.category === activeCategory;
      const matchSearch =
        !query ||
        ev.title.toLowerCase().includes(query) ||
        ev.shortSummary.toLowerCase().includes(query) ||
        ev.venue.toLowerCase().includes(query);
      return matchStatus && matchCategory && matchSearch;
    });

    if (!filtered.length) {
      grid.innerHTML = renderEmptyState(
        'No matching events found',
        'Try adjusting your search or filter selection, or check back as administrators publish new events.'
      );
      return;
    }

    grid.innerHTML = filtered
      .map(
        (ev) => `
        <article class="card">
          <div class="card-media">
            ${renderVisualMedia(ev.imageUrl, ev.title, ev.title)}
          </div>
          <div class="card-body">
            <div class="card-meta">
              <span class="badge badge-burgundy">${escapeHtml(ev.status)}</span>
              <span class="badge badge-champagne">${escapeHtml(ev.category)}</span>
              ${ev.isPlaceholder ? '<span class="badge badge-placeholder">Editable Placeholder</span>' : ''}
            </div>
            <h3 class="card-title">${escapeHtml(ev.title)}</h3>
            <p class="card-text">${escapeHtml(ev.shortSummary)}</p>
            <p style="font-size:0.85rem;color:var(--text-muted);margin-bottom:0;">
              <strong>Date:</strong> ${escapeHtml(ev.displayDate || formatDate(ev.eventDate))}<br />
              <strong>Venue:</strong> ${escapeHtml(ev.venue)}
            </p>
            <div class="card-footer">
              <a href="event-details.html?slug=${encodeURIComponent(ev.slug || ev._id)}" class="btn btn-primary btn-sm">
                ${ev.status === 'upcoming' && ev.registrationOpen ? 'Details &amp; Register' : 'View Details'}
              </a>
            </div>
          </div>
        </article>`
      )
      .join('');
  };

  grid.innerHTML = renderLoading('Loading club events...');
  try {
    const res = await request('/events');
    allEvents = res.data || [];
  } catch (err) {
    grid.innerHTML = `<div class="alert alert-error" style="grid-column:1/-1;">Unable to load events from the server right now (${escapeHtml(err.message)}). Ensure the backend API is running.</div>`;
    return;
  }

  renderList();

  statusPills.forEach((btn) => {
    btn.addEventListener('click', () => {
      statusPills.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeStatus = btn.dataset.statusFilter;
      renderList();
    });
  });

  categorySelect?.addEventListener('change', () => {
    activeCategory = categorySelect.value;
    renderList();
  });

  searchInput?.addEventListener('input', renderList);
});
