async function createReview(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const propertyId = form.getAttribute("action").split("/")[2];
    form.classList.add("was-validated");
    if (!form.checkValidity()) return false;

    const author = form.elements.author.value.trim();
    const date = form.elements.date.value.trim();
    const rating = form.elements.rating.value;
    const comment = form.elements.comment.value.trim();

    try {
        const response = await fetch(`/property/${propertyId}/review`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ author, date, rating, comment }),
        });

        const result = await response.json();

        if (response.ok && result.success) {
            form.reset();
            form.classList.remove("was-validated");
            document.getElementById("noReviews")?.remove();

            let stars = "";
            for (let i = 1; i <= 5; i++) {
                if (i <= result.review.rating)
                    stars += `<i class="bi bi-star-fill"></i>`;
                else
                    stars += `<i class="bi bi-star"></i>`;
            }

            const newReview = document.createElement("div");
            newReview.className = "card mb-3";
            newReview.id = result.review._id;
            newReview.innerHTML = `
                        <div class="card-body p-2 p-md-3">
                            <div class="d-flex flex-wrap justify-content-start align-items-center mb-2">
                                <h6 class="fw-bold mb-0"></h6>
                                <small class="text-warning ms-1">${stars}</small>
                            </div>
                            <small class="text-muted text-start d-block mb-0 w-100 mt-1"></small>
                            <p class="card-text small text-muted"></p>
                            <div class="d-flex flex-nowrap">
                                <button type="button" class="btn btn-sm btn-outline-secondary"
                                    onclick="beginEditReview(event)">Edit</button>
                                <button type="button" class="btn btn-sm btn-outline-danger ms-1"
                                    onclick="deleteReview(event)">Delete</button>
                            </div>
                        </div>
          `;
            newReview.querySelector("h6").textContent = result.review.author;
            newReview.querySelector("small.text-muted").textContent = result.review.date;
            newReview.querySelector("p.card-text").textContent = result.review.comment;

            // La reseña aparece justo encima del formulario
            form.closest(".card.mt-4").insertAdjacentElement("beforebegin", newReview);
        } else {
            showErrorModal(result.message || "Error al guardar la reseña.");
        }
    } catch (error) {
        console.error("Error al guardar la reseña:", error);
        showErrorModal("No se pudo procesar su solicitud: " + error.message);
    }
    return false;
}

function beginEditReview(event) {
    event.preventDefault();

    const card = event.currentTarget.closest(".card");
    const body = card.querySelector(".card-body");
    if (card.querySelector(".edit-review-form")) return;

    const author = card.querySelector("h6").textContent.trim();
    const rating = card.querySelectorAll(".text-warning .bi-star-fill").length;
    const date = card.querySelector("small.text-muted").textContent.trim();
    const comment = card.querySelector("p.card-text").textContent;

    let options = "";
    for (let i = 5; i >= 1; i--) {
        options += `<option value="${i}"${i === rating ? " selected" : ""}>${i} Star${i > 1 ? "s" : ""}</option>`;
    }

    // El id de la tarjeta es el id de la reseña; el de la propiedad está en la action del formulario de crear
    const reviewId = card.id;
    const propertyId = reviewForm.getAttribute("action").split("/")[2];
    const form = document.createElement("form");
    form.className = "edit-review-form card-body p-2 p-md-3";
    form.action = `/property/${propertyId}/review/${reviewId}/edit`;
    form.method = 'POST';
    form.noValidate = true;
    form.innerHTML = `
        <input type="hidden" name="reviewId" value="${reviewId}">
        <div class="row g-2 mb-2">
            <div class="col-12">
                <label for="editReviewAuthor" class="form-label small mb-1">Your Name</label>
                <input type="text" class="form-control form-control-sm" id="editReviewAuthor" name="author"
                    minlength="2" maxlength="50" required placeholder="e.g. Maria Rodríguez">
                <div class="invalid-feedback">The author name must be between 2 and 50 characters.</div>
            </div>
            <div class="col-7">
                <label for="editReviewDate" class="form-label small mb-1">Date</label>
                <input type="date" class="form-control form-control-sm" id="editReviewDate" name="date" required>
                <div class="invalid-feedback">Please provide a valid date.</div>
            </div>
            <div class="col-5">
                <label for="editReviewRating" class="form-label small mb-1">Rating</label>
                <select class="form-select form-select-sm" id="editReviewRating" name="rating" required>${options}</select>
                <div class="invalid-feedback">Rating must be between 1 and 5.</div>
            </div>
        </div>
        <div class="row mb-2">
            <label for="editReviewComment" class="form-label small mb-1">Comment</label>
            <textarea class="form-control form-control-sm" id="editReviewComment" name="comment" rows="3"
                minlength="5" maxlength="500" required placeholder="Write your review here..."></textarea>
            <div class="invalid-feedback">The review text must be between 5 and 500 characters.</div>
        </div>
        <div class="d-flex flex-column flex-sm-row justify-content-end gap-2">
            <button type="submit" class="btn btn-sm btn-primary">Save</button>
            <button type="reset" class="btn btn-sm btn-outline-dark">Cancel</button>
        </div>
    `;
    form.elements.author.value = author;
    form.elements.date.value = date;
    form.elements.comment.value = comment;
    form.addEventListener("submit", saveEditReview);
    form.addEventListener("reset", cancelEditReview);

    body.classList.add("d-none");
    body.insertAdjacentElement("afterend", form);
}

// Descarta la edición: elimina el formulario y vuelve a mostrar la reseña sin cambios
function cancelEditReview(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const reviewId = form.elements.reviewId.value;
    const body = document.getElementById(reviewId).querySelector(".card-body.d-none");
    form.remove();
    body.classList.remove("d-none");
}

// Envía la edición al servidor y, si va bien, vuelve a mostrar la tarjeta con los datos nuevos
async function saveEditReview(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const propertyId = reviewForm.getAttribute("action").split("/")[2];
    const reviewId = form.elements.reviewId.value;
    form.classList.add("was-validated");
    if (!form.checkValidity()) return false;

    const author = form.elements.author.value.trim();
    const date = form.elements.date.value.trim();
    const rating = form.elements.rating.value;
    const comment = form.elements.comment.value.trim();

    try {
        const response = await fetch(`/property/${propertyId}/review/${reviewId}/edit`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ author, date, rating, comment }),
        });
        const result = await response.json();
        if (!response.ok || !result.success) {
            showErrorModal(result.message || "Error al guardar la edición de la reseña.");
            return false;
        }
        const body = document.getElementById(reviewId).querySelector(".card-body.d-none");
        let stars = "";
        for (let i = 1; i <= 5; i++) {
            if (i <= result.review.rating)
                stars += `<i class="bi bi-star-fill"></i>`;
            else
                stars += `<i class="bi bi-star"></i>`;
        }
        body.querySelector("h6").textContent = author;
        body.querySelector(".text-warning").innerHTML = stars;
        body.querySelector("small.text-muted").textContent = date;
        body.querySelector("p.card-text").textContent = comment;

        form.remove();
        body.classList.remove("d-none");
    } catch (error) {
        console.error("Error al editar la reseña:", error);
        showErrorModal("No se pudo procesar su solicitud: " + error.message);
    }
    return false;
}

async function deleteReview(event) {
    event.preventDefault();

    const card = event.currentTarget.closest(".card");
    const reviewId = card.id;
    const propertyId = reviewForm.getAttribute("action").split("/")[2];
    try {
        const response = await fetch(`/property/${propertyId}/review/${reviewId}/delete`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({}),
        });
        const result = await response.json();
        if (!response.ok || !result.success) {
            showErrorModal(result.message || "Error al eliminar la reseña.");
            return false;
        }
        card.remove();
    } catch (error) {
        console.error("Error al eliminar la reseña:", error);
        showErrorModal("No se pudo procesar su solicitud: " + error.message);
    }
}
const reviewForm = document.querySelector('form[action$="/review"]');
reviewForm.addEventListener("submit", createReview);

