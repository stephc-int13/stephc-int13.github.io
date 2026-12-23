// Fills the "read next" menu with random entries from entries.js.
// Only loaded by pages whose author did not choose the links by hand.
// Without JavaScript the menu keeps its two links to the archives.
(() => {
    const list = document.querySelector(".read-next-list[data-random]");
    const entries = window.carnetEntries?.[document.documentElement.lang];
    if (!list || !entries) return;

    // The home page is a copy of a post under another URL, so compare titles too.
    const page = location.pathname.split("/").pop().replace(/\.html$/, "") + ".html";
    const title = document.getElementById("title")?.textContent.trim().toLowerCase();
    const pool = entries.filter((entry) => entry[0] !== page && entry[1].toLowerCase() !== title);
    const count = Math.min(Number(list.dataset.random), pool.length);
    if (!count) return;

    function span(className, text) {
        const element = document.createElement("span");
        element.className = className;
        element.textContent = text;
        return element;
    }

    const items = [];
    for (let i = 0; i < count; i++) {
        const [[url, name, section, minutes]] = pool.splice(Math.floor(Math.random() * pool.length), 1);
        const link = document.createElement("a");
        link.href = url;
        const meta = span("read-next-meta", `${section} `);
        meta.append(span("read-next-time", `${minutes} min`));
        link.append(span("read-next-title", name), " ", meta);
        const item = document.createElement("li");
        item.append(link);
        items.push(item);
    }
    list.replaceChildren(...items);
})();
