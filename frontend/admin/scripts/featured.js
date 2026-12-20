import { requireAdmin, getCsrfToken } from "./auth.js";

import { API_URL } from "../../js/config.js";

const list = document.querySelector("#featured-list");
const saveButton = document.querySelector("#save-order");
const resetButton = document.querySelector("#reset-order");
const message = document.querySelector("#featured-message");

let artworks = [];
let savedIds = [];
let currentIds = [];

let draggedId = null;
let saving = false;


function hasChanges() {
    return JSON.stringify(currentIds) !== JSON.stringify(savedIds);
}


function updateButtons() {
    const disabled = !hasChanges() || saving;

    saveButton.disabled = disabled;
    resetButton.disabled = disabled;
}


function moveArtwork(fromIndex, toIndex) {
    if (saving || fromIndex === toIndex) {
        return;
    }

    if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= currentIds.length ||
        toIndex >= currentIds.length
    ) {
        return;
    }

    const [id] = currentIds.splice(fromIndex, 1);
    currentIds.splice(toIndex, 0, id);

    renderList();
    message.textContent = "There are unsaved changes.";
}


function renderList() {
    list.replaceChildren();

    currentIds.forEach((id, index) => {
        const artwork = artworks.find(item => item.id === id);

        const item = document.createElement("li");
        item.className = "featured-item";
        item.draggable = !saving;
        item.dataset.id = String(id);

        const imageWrapper = document.createElement('div');
        imageWrapper.className = 'admin-artwork__image row-item';

        const img = document.createElement('img');
        img.src = artwork.thumbnail;
        img.className = 'admin-row__image';

        imageWrapper.append(img);

        const handle = document.createElement("span");
        handle.className = "featured-item__handle";
        handle.textContent = "⠿";
        handle.title = "Drag";

        const position = document.createElement("span");
        position.className = "featured-item__position";
        position.textContent = String(index + 1);

        const title = document.createElement("span");
        title.className = "featured-item__title";
        title.textContent = artwork.title;

        const controls = document.createElement("div");
        controls.className = "featured-item__controls";

        const up = document.createElement("button");
        up.type = "button";
        up.textContent = "↑";
        up.classList.add("button", "button-drag");
        up.title = "Move up";
        up.disabled = saving || index === 0;
        up.addEventListener("click", () => {
            moveArtwork(index, index - 1);
        });
        
        const down = document.createElement("button");
        down.type = "button";
        down.textContent = "↓";
        down.classList.add("button", "button-drag");
        down.title = "Move down";
        down.disabled = saving || index === currentIds.length - 1;
        down.addEventListener("click", () => {
            moveArtwork(index, index + 1);
        });

        controls.append(up, down);
        item.append(handle, position, imageWrapper, title, controls);

        item.addEventListener("dragstart", event => {
            draggedId = id;
            event.dataTransfer.effectAllowed = "move";
            event.dataTransfer.setData("text/plain", String(id));
            item.classList.add("is-dragging");
        });

        item.addEventListener("dragover", event => {
            if (draggedId === null || draggedId === id) {
                return;
            }

            event.preventDefault();
            event.dataTransfer.dropEffect = "move";
            item.classList.add("is-drag-over");
        });

        item.addEventListener("dragleave", () => {
            item.classList.remove("is-drag-over");
        });

        item.addEventListener("drop", event => {
            event.preventDefault();

            if (draggedId === null) {
                return;
            }

            const fromIndex = currentIds.indexOf(draggedId);
            const toIndex = currentIds.indexOf(id);

            draggedId = null;
            moveArtwork(fromIndex, toIndex);
        });

        item.addEventListener("dragend", () => {
            draggedId = null;

            list.querySelectorAll(".featured-item").forEach(el => {
                el.classList.remove(
                    "is-dragging",
                    "is-drag-over"
                );
            });
        });

        list.append(item);
    });

    updateButtons();
}


async function loadFeatured() {
    const response = await fetch(
        `${API_URL}/api/admin/featured-artworks`,
        { credentials: "include" }
    );

    if (!response.ok) {
        throw new Error("Failed to load featured artworks.");
    }

    artworks = await response.json();

    savedIds = artworks.map(artwork => artwork.id);
    currentIds = [...savedIds];

    renderList();

    if (artworks.length === 0) {
        message.textContent = "No featured artworks for sorting.";
    }
}


async function saveOrder() {
    if (!hasChanges() || saving) {
        return;
    }

    saving = true;
    renderList();
    message.textContent = "Saving...";

    try {
        const response = await fetch(
            `${API_URL}/api/admin/featured-artworks`,
            {
                method: "PUT",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    artwork_ids: currentIds
                })
            }
        );

        if (!response.ok) {
            throw new Error(
                `Saving error: HTTP ${response.status}`
            );
        }

        savedIds = [...currentIds];
        message.textContent = "Order saved.";
    } catch (error) {
        message.textContent = error.message;
    } finally {
        saving = false;
        renderList();
    }
}


saveButton.addEventListener("click", saveOrder);

resetButton.addEventListener("click", () => {
    currentIds = [...savedIds];
    renderList();
    message.textContent = "Changes canceled.";
});


async function init() {
    try {
        await requireAdmin();
        await loadFeatured();
    } catch (error) {
        message.textContent = error.message;
    }
}


init();