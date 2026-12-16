// Sends the review forms (create, delete, edit) through the shared async helpers.
// Delegated on document so it also works for forms added dynamically.
document.addEventListener('submit', (event) => {
    const form = event.target;
    if (!form.matches('[data-review-form]') || event.defaultPrevented) {
        return;
    }
    event.preventDefault();
    submitFormAsync(form, onReviewSaved);
});

function onReviewSaved(data) {
    // The review list will be updated in place here; for now the page is reloaded.
    window.location.assign(data.redirectUrl);
}
