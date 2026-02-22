// Reads product id from localStorage and renders product from embedded DB JSON

(function () {
  const root = document.getElementById('clientDetails');
  if (!root) return;

  // Read embedded JSON safely
  let products = [];
  try {
    const el = document.getElementById('productsData');
    products = el ? JSON.parse(el.textContent || '[]') : [];
  } catch (e) {
    products = [];
  }

  const selectedId = Number(localStorage.getItem('bazaario_selected_product_id'));

  const p = products.find((x) => Number(x.product_id) === selectedId) || products[0];

  if (!p) {
    root.textContent = 'No products found.';
    return;
  }

  const imgSrc = (p.image && /^https?:\/\//i.test(p.image)) ? p.image : `/img/${p.image || 'noimage.jpg'}`;

  root.innerHTML = `
    <h2>${p.product_name}</h2>
    <p><strong>Price:</strong> ₪${p.product_price}</p>
    ${p.category_name ? `<p><strong>Category:</strong> ${p.category_name}</p>` : ''}
    <p><strong>Condition:</strong> ${p.product_condition || ''}</p>
    <p><strong>Date:</strong> ${p.product_date || ''}</p>
    <p>${p.product_description || ''}</p>
    <img src="${imgSrc}" class="product_img" style="max-width:420px" onerror="this.onerror=null;this.src='/img/noimage.jpg';" />
    <p style="margin-top:12px;"><a href="/products/${p.product_id}">Open full details</a> | <a href="/products">Back to browse</a></p>
  `;
})();
