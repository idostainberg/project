// Client-side validations (at least 2 required by course)

(function () {
  const form = document.getElementById('addProductForm');
  if (!form) return;

  function showError(msg) {
    let box = document.querySelector('.error');
    if (!box) {
      box = document.createElement('p');
      box.className = 'error';
      form.parentElement.insertBefore(box, form);
    }
    box.textContent = msg;
  }

  function isValidImageRef(value) {
    const v = (value || '').trim();
    if (!v) return false;
    const hasExt = /\.(jpg|jpeg|png|webp)$/i.test(v);
    const isUrl = /^https?:\/\//i.test(v);
    return hasExt && (isUrl || !v.includes('/'));
  }

  form.addEventListener('submit', (e) => {
    const name = form.productName.value.trim();
    const price = Number(form.productPrice.value);
    const image = form.image.value.trim();

    if (name.length < 3) {
      e.preventDefault();
      showError('Product name must be at least 3 characters.');
      return;
    }

    if (!Number.isFinite(price) || price <= 0 || price > 500000) {
      e.preventDefault();
      showError('Price must be between 1 and 500,000.');
      return;
    }

    if (!isValidImageRef(image)) {
      e.preventDefault();
      showError('Image must be a file name (from /public/img) or a full URL ending with .jpg/.jpeg/.png/.webp');
      return;
    }
  });
})();
