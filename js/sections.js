async function loadHtml(targetSelector, filePath) {
  const target = document.querySelector(targetSelector);
  const response = await fetch(filePath);

  if (!response.ok) {
    throw new Error(`Impossible de charger ${filePath}`);
  }

  target.innerHTML = await response.text();
}

async function loadJson(filePath) {
  const response = await fetch(filePath);

  if (!response.ok) {
    throw new Error(`Impossible de charger ${filePath}`);
  }

  return response.json();
}

function createElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function isHttpsUrl(value) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function setExternalLink(link, value) {
  if (!link) return;
  if (isHttpsUrl(value)) {
    link.href = value;
    link.hidden = false;
  } else {
    link.hidden = true;
  }
}

function applySiteSettings(settings) {
  document.querySelectorAll("[data-setting]").forEach((element) => {
    const value = settings[element.dataset.setting];
    if (typeof value === "string") element.textContent = value;
  });

  document.querySelectorAll("[data-setting-image]").forEach((image) => {
    const value = settings[image.dataset.settingImage];
    if (typeof value === "string" && (isHttpsUrl(value) || value.startsWith("/assets/uploads/"))) {
      image.src = value;
    }
  });

  const whatsappNumber = String(settings.whatsappNumber || "").replace(/\D/g, "");
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(settings.whatsappMessage || "")}`;
  document.querySelectorAll(".whatsapp-link, .whatsapp-float").forEach((link) => {
    if (/^\d{8,15}$/.test(whatsappNumber)) {
      link.href = whatsappUrl;
      link.hidden = false;
    } else {
      link.hidden = true;
    }
  });

  document.querySelectorAll(".footer-email").forEach((link) => {
    link.href = `mailto:${settings.email || ""}`;
  });

  setExternalLink(document.querySelector("[data-youtube]"), settings.youtubeChannel);
  setExternalLink(document.querySelector("[data-podcast]"), settings.podcastPlatform);

  [
    ["instagram", "data-instagram"],
    ["tiktok", "data-tiktok"],
    ["linkedin", "data-linkedin"]
  ].forEach(([key, attribute]) => {
    document.querySelectorAll(`[${attribute}]`).forEach((link) => {
      if (key === "instagram" && !isHttpsUrl(settings[key])) {
        link.href = "#";
        link.hidden = false;
      } else {
        setExternalLink(link, settings[key]);
      }
    });
  });
}

function formatArticleDate(dateValue) {
  const date = new Date(`${dateValue}T12:00:00`);
  if (Number.isNaN(date.getTime())) return dateValue || "";
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(date);
}

function renderArticleList(articles) {
  const grid = document.querySelector("#articleGrid");
  const visibleArticles = articles.filter((article) => article.published);

  if (!visibleArticles.length) {
    grid.append(createElement("p", "empty-state", "Les prochains articles seront publiés ici."));
    return;
  }

  visibleArticles.forEach((article) => {
    const card = createElement("article", "article-card");
    card.append(createElement("div", "article-category", article.category));
    card.append(createElement("h3", "", article.title));
    card.append(createElement("p", "", article.excerpt));

    const date = createElement("time", "article-date", formatArticleDate(article.date));
    date.dateTime = article.date;
    card.append(date);

    const link = createElement("a", "article-link", "Lire l’article →");
    link.href = `?article=${encodeURIComponent(article.slug)}#blog`;
    link.setAttribute("aria-label", `Lire l’article : ${article.title}`);
    card.append(link);
    grid.append(card);
  });
}

function renderArticlePage(articles) {
  const slug = new URLSearchParams(window.location.search).get("article");
  if (!slug) return;

  const article = articles.find((item) => item.slug === slug && item.published);
  if (!article) return;

  const main = document.querySelector("#site-content");
  main.replaceChildren();

  const section = createElement("section", "article-page");
  section.id = "article";
  const container = createElement("article", "article-content container");
  const backLink = createElement("a", "article-back", "← Retour au blog");
  backLink.href = `${window.location.pathname}#blog`;
  container.append(backLink);
  container.append(createElement("span", "article-category", article.category));
  container.append(createElement("h1", "article-title", article.title));

  const date = createElement("time", "article-date", formatArticleDate(article.date));
  date.dateTime = article.date;
  container.append(date);
  container.append(createElement("p", "article-excerpt", article.excerpt));

  const body = createElement("div", "article-body");
  String(article.body || "").split(/\n\s*\n/).forEach((paragraph) => {
    const trimmed = paragraph.trim();
    if (trimmed) body.append(createElement("p", "", trimmed));
  });
  container.append(body);
  section.append(container);
  main.append(section);
  document.title = `${article.title} | Badra Aliou Diarra`;
}

function renderPlans(plans) {
  const grid = document.querySelector("#formatGrid");
  const visiblePlans = plans.filter((plan) => plan.published);

  if (!visiblePlans.length) {
    grid.append(createElement("p", "empty-state", "Les formules seront bientôt disponibles."));
    return;
  }

  visiblePlans.forEach((plan, index) => {
    const card = createElement("article", `format-card${index === 0 ? " featured" : ""}`);
    card.append(createElement("h3", "", plan.title));
    card.append(createElement("p", "", plan.description));
    card.append(createElement("span", "price", plan.price));
    card.append(createElement("div", "small-note", plan.duration));
    card.append(createElement("div", "small-note", plan.frequency));
    card.append(createElement("div", "small-note", plan.modality));
    grid.append(card);
  });
}

function renderTestimonials(testimonials) {
  const grid = document.querySelector("#testimonialGrid");
  const visibleTestimonials = testimonials.filter((testimonial) => testimonial.published);

  if (!visibleTestimonials.length) {
    grid.append(createElement("p", "empty-state", "Les témoignages seront publiés ici avec l’accord des élèves ou de leurs parents."));
    return;
  }

  visibleTestimonials.forEach((testimonial) => {
    const card = createElement("article", "testimonial");
    card.append(createElement("q", "", testimonial.quote));
    card.append(createElement("footer", "", `— ${testimonial.name}`));
    grid.append(card);
  });
}

function renderVideos(videos) {
  const grid = document.querySelector("#videoGrid");
  const visibleVideos = videos.filter((video) => video.published && /^[\w-]{11}$/.test(video.youtubeId || ""));

  if (!visibleVideos.length) {
    grid.append(createElement("p", "empty-state", "Les prochaines vidéos seront bientôt disponibles."));
    return;
  }

  visibleVideos.forEach((video) => {
    const card = createElement("article", "video-card");
    const frame = document.createElement("iframe");
    frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.youtubeId)}`;
    frame.title = video.title;
    frame.loading = "lazy";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    frame.allowFullscreen = true;

    const copy = document.createElement("div");
    copy.append(createElement("span", "video-language", video.category));
    copy.append(createElement("h3", "", video.title));
    copy.append(createElement("p", "", video.description));
    card.append(frame, copy);
    grid.append(card);
  });
}

function renderPodcasts(episodes) {
  const list = document.querySelector("#episodeList");
  const visibleEpisodes = episodes.filter((episode) => episode.published);

  if (!visibleEpisodes.length) {
    list.append(createElement("p", "empty-state", "Les prochains épisodes seront bientôt disponibles."));
    return;
  }

  visibleEpisodes.forEach((episode, index) => {
    const item = createElement("article", "episode");
    item.append(createElement("span", "episode-number", String(index + 1).padStart(2, "0")));
    const details = document.createElement("div");
    details.append(createElement("h3", "", episode.title));
    details.append(createElement("p", "", [episode.language, episode.duration].filter(Boolean).join(" · ")));
    if (episode.description) details.append(createElement("p", "episode-description", episode.description));

    if (isHttpsUrl(episode.audioUrl)) {
      const audio = document.createElement("audio");
      audio.controls = true;
      audio.preload = "none";
      audio.src = episode.audioUrl;
      audio.setAttribute("aria-label", `Écouter ${episode.title}`);
      item.append(details, audio);
    } else {
      item.append(details);
      if (isHttpsUrl(episode.episodeUrl)) {
        const link = createElement("a", "episode-external", "Écouter →");
        link.href = episode.episodeUrl;
        link.target = "_blank";
        link.rel = "noopener";
        item.append(link);
      }
    }

    list.append(item);
  });
}

async function initializeSite() {
  const sectionFiles = [
    "hero",
    "about",
    "courses",
    "formats",
    "testimonials",
    "blog",
    "videos",
    "podcasts",
    "faq",
    "contact"
  ];

  try {
    await loadHtml("#site-header", "components/header.html");
    for (const name of sectionFiles) {
      const response = await fetch(`sections/${name}.html`);
      if (!response.ok) throw new Error(`Impossible de charger la section ${name}`);
      document.querySelector("#site-content").insertAdjacentHTML("beforeend", await response.text());
    }
    await loadHtml("#site-footer", "components/footer.html");

    const [settings, blog, testimonials, library] = await Promise.all([
      loadJson("content/settings.json"),
      loadJson("content/blog.json"),
      loadJson("content/testimonials.json"),
      loadJson("content/library.json")
    ]);

    applySiteSettings(settings);
    renderArticleList(blog.articles || []);
    renderPlans(settings.plans || []);
    renderTestimonials(testimonials.testimonials || []);
    renderVideos(library.videos || []);
    renderPodcasts(library.podcasts || []);
    renderArticlePage(blog.articles || []);
    window.initializeNavigation();
  } catch (error) {
    document.querySelector("#site-content").innerHTML =
      `<section><div class="container"><h1>Chargement impossible</h1><p>Ouvrez ce site avec un serveur local (Live Server ou un hébergement web).</p></div></section>`;
    console.error(error);
  }
}

initializeSite();
