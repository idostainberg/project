// Course requirements covered here:
// - events + user input (keyup)
// - write into element (#resultsCount)
// - dynamic class change (.match)
// - jQuery usage
// - pass data between screens: keep the last search in localStorage (so it persists between Browse <-> View)

$(function () {
  const $search = $('#searchInput');
  const $cards = $('.product-card');
  const $count = $('#resultsCount');
  const $clearBtn = $('#clearBtn');
  const $catSelect = $('#catSelect');
  const $form = $('#browseForm');

  function update() {
    const q = ($search.val() || '').toLowerCase().trim();
    let shown = 0;

    $cards.each(function () {
      const $card = $(this);
      const name = ($card.data('name') || '').toString();
      const match = !q || name.includes(q);

      if (match) {
        $card.show();
        $card.addClass('match');
        shown++;
      } else {
        $card.hide();
        $card.removeClass('match');
      }
    });

    $count.text(`Showing ${shown} item(s)`);

    // Save search between screens (Browse -> View -> Back)
    localStorage.setItem('bazaario_last_search', q);
  }

  // restore last search
  const last = localStorage.getItem('bazaario_last_search') || '';
  if (last) $search.val(last);

  update();
  $search.on('keyup', update);

  // Clear should reset BOTH the category filter (server-side) and the search text (client-side)
  $clearBtn.on('click', function () {
    $search.val('');
    localStorage.removeItem('bazaario_last_search');

    if ($catSelect.length) $catSelect.val('');

    // Reload with no query params
    window.location.href = '/products';
  });

  // Category filter applies immediately (no Apply button)
  $catSelect.on('change', function () {
    if ($form.length) $form.trigger('submit');
  });
});
