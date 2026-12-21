document.addEventListener('submit', (event) => {
    const form = event.target;
    if (!form.matches('[data-review-form]') || event.defaultPrevented) {
        return;
    }
    event.preventDefault();
    submitFormAsync(form, onReviewSaved);
});

function onReviewSaved(data) {
    window.location.assign(data.redirectUrl);
}
