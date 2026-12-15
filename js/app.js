/* ==============================
   全局状态
============================== */

const STORAGE_KEYS = {
    GITHUB_USER: "myModules_githubUser",
    GITHUB_REPO: "myModules_githubRepo",
    THEME: "myModules_theme"
};

let currentResourceType = "";
let currentCategory = "";
let currentPlatform = "";
let currentGroup = null;
let currentModalModule = null;
let currentModalResourceType = "";
let currentModalPlatform = "";
let toastTimer = null;

/* ==============================
   DOM 元素
============================== */

const $ = id => document.getElementById(id);

const dom = {
    moduleGrid: $("moduleGrid"),
    searchInput: $("searchInput"),
    categoryFilters: $("categoryFilters"),
    platformFilter: $("platformFilter"),
    resourceTypeFilters: $("resourceTypeFilters"),
    breadcrumb: $("breadcrumb"),
    emptyState: $("emptyState"),

    modalBackdrop: $("modalBackdrop"),
    modalClose: $("modalClose"),
    modalCancel: $("modalCancel"),
    modalImport: $("modalImport"),
    modalCopy: $("modalCopy"),
    modalCategory: $("modalCategory"),
    modalTitle: $("modalTitle"),
    modalDescription: $("modalDescription"),
    modalAuthor: $("modalAuthor"),
    modalUpdated: $("modalUpdated"),
    modalPlatforms: $("modalPlatforms"),
    modalHint: $("modalHint"),

    toast: $("toast"),
    totalCount: $("totalCount"),
    resultCount: $("resultCount"),
    resultSummary: $("resultSummary"),

    githubUser: $("githubUser"),
    githubRepo: $("githubRepo"),
    githubSettingsCard: $("githubSettingsCard"),
    saveGitHubSettings: $("saveGitHubSettings"),
    editGitHubSettings: $("editGitHubSettings"),

    themeButton: $("themeButton"),
    backToTop: $("backToTop")
};

/* ==============================
   基础工具
============================== */

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}

function showToast(message) {
    dom.toast.textContent = message;
    dom.toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        dom.toast.classList.remove("show");
    }, 2200);
}

function getGitHubSettings() {
    return {
        user: localStorage.getItem(STORAGE_KEYS.GITHUB_USER) || "",
        repo: localStorage.getItem(STORAGE_KEYS.GITHUB_REPO) || ""
    };
}

function replaceGitHubPlaceholder(value) {
    if (!value || typeof value !== "string") {
        return "";
    }

    const { user, repo } = getGitHubSettings();

    return value
        .replaceAll(GITHUB_PLACEHOLDER.USER, encodeURIComponent(user))
        .replaceAll(GITHUB_PLACEHOLDER.REPO, encodeURIComponent(repo));
}

function ensureGitHubConfigured(item, platform = "") {
    if (!item) {
        return true;
    }

    const platforms = platform ? [platform] : getAvailablePlatforms(item);
    const hasPlaceholder = platforms.some(currentPlatform => {
        const link = getModuleLink(item, currentPlatform);

        return typeof link === "string" && (
            link.includes(GITHUB_PLACEHOLDER.USER) ||
            link.includes(GITHUB_PLACEHOLDER.REPO)
        );
    });

    if (!hasPlaceholder) {
        return true;
    }

    const { user, repo } = getGitHubSettings();

    if (user && repo) {
        return true;
    }

    dom.githubSettingsCard.hidden = false;
    dom.editGitHubSettings.hidden = true;
    showToast("请先配置 GitHub 用户名和仓库名称");
    dom.githubSettingsCard.scrollIntoView({ behavior: "smooth", block: "center" });

    return false;
}

/* ==============================
   GitHub 设置
============================== */

function initGitHubSettings() {
    const settings = getGitHubSettings();

    dom.githubUser.value = settings.user;
    dom.githubRepo.value = settings.repo;

    function toggleSettings(show) {
        dom.githubSettingsCard.hidden = !show;
        dom.editGitHubSettings.hidden = show;
    }

    toggleSettings(!settings.user || !settings.repo);

    dom.saveGitHubSettings.addEventListener("click", () => {
        const user = dom.githubUser.value.trim();
        const repo = dom.githubRepo.value.trim();

        if (!user || !repo) {
            showToast("请填写 GitHub 用户名和仓库名称");
            return;
        }

        localStorage.setItem(STORAGE_KEYS.GITHUB_USER, user);
        localStorage.setItem(STORAGE_KEYS.GITHUB_REPO, repo);

        toggleSettings(false);
        showToast("GitHub 设置已保存");
        renderModules();
    });

    dom.editGitHubSettings.addEventListener("click", () => {
        toggleSettings(true);
    });
}

/* ==============================
   平台与资源类型
============================== */

function getAllPlatforms() {
    return Object.values(PLATFORM).map(platform => platform.name);
}

const modulesMap = {
    [RESOURCE_TYPE.REWRITE]: modulesRewrite,
    [RESOURCE_TYPE.FILTER]: modulesFilter,
    [RESOURCE_TYPE.CONFIG]: modulesConfig
};

function getModulesByResourceType(type) {
    return Array.isArray(modulesMap[type]) ? modulesMap[type] : [];
}

function getCurrentModules() {
    return getModulesByResourceType(currentResourceType);
}

function findCurrentModule(id) {
    return getCurrentModules().find(item => item.id === id);
}

function getAllResourceTypes() {
    return Object.values(RESOURCE_TYPE).filter(type =>
        Array.isArray(modulesMap[type]) && modulesMap[type].length > 0
    );
}

function getModuleLink(item, platform) {
    if (!item || !platform) {
        return "";
    }

    let url = "";

    if (item.links && typeof item.links === "object") {
        if (!Object.prototype.hasOwnProperty.call(item.links, platform)) {
            return "";
        }

        url = item.links[platform] || item.url || "";
    } else if (item.url) {
        if (!getAllPlatforms().includes(platform)) {
            return "";
        }

        url = item.url;
    }

    if (!url || typeof url !== "string") {
        return "";
    }

    return replaceGitHubPlaceholder(url);
}

function getAvailablePlatforms(item) {
    if (!item) {
        return [];
    }

    if (item.links && typeof item.links === "object") {
        return Object.keys(item.links);
    }

    return item.url ? getAllPlatforms() : [];
}

function getGroupPlatforms(group) {
    if (!group || !Array.isArray(group.modules)) {
        return [];
    }

    const platforms = new Set();

    group.modules.forEach(item => {
        getAvailablePlatforms(item).forEach(platform => {
            platforms.add(platform);
        });
    });

    return [...platforms];
}

/* ==============================
   导入链接
============================== */

function getImportUrl(item, platform, resourceType) {
    const link = getModuleLink(item, platform);

    if (!link) {
        return "";
    }

    const platformConfig = Object.values(PLATFORM).find(item => item.name === platform);
    const platformScheme = platformConfig?.urlScheme;
    const type = resourceType || RESOURCE_TYPE.REWRITE;
    const scheme = platformScheme && typeof platformScheme === "object"
        ? platformScheme[type]
        : platformScheme;

    if (!scheme) {
        return "";
    }

    let importData = link;

    if (platform === PLATFORM.QX.name && [RESOURCE_TYPE.REWRITE, RESOURCE_TYPE.FILTER].includes(type)) {
        importData = JSON.stringify({
            [type]: [
                `${link}, tag=${item.name}, update-interval=-1, opt-parser=false`
            ]
        });
    }

    return scheme + encodeURIComponent(importData);
}

/* ==============================
   初始化筛选器
============================== */

function initResourceTypeFilters() {
    const types = getAllResourceTypes();

    dom.resourceTypeFilters.replaceChildren();

    if (types.length === 0) {
        dom.resourceTypeFilters.hidden = true;
        document.body.classList.remove("has-resource-tabs");
        currentResourceType = "";
        return;
    }

    if (!types.includes(currentResourceType)) {
        currentResourceType = types[0];
    }

    if (types.length === 1) {
        dom.resourceTypeFilters.hidden = true;
        document.body.classList.remove("has-resource-tabs");
        return;
    }

    dom.resourceTypeFilters.hidden = false;
    document.body.classList.add("has-resource-tabs");

    types.forEach(type => {
        const button = createElement(
            "button",
            "resource-type-button",
            RESOURCE_TYPE_NAME[type] || type
        );

        button.type = "button";
        button.dataset.resourceType = type;
        button.dataset.shortLabel = Array.from(button.textContent.trim())[0] || "";

        if (type === currentResourceType) {
            button.classList.add("active");
        }

        button.addEventListener("click", () => {
            if (currentResourceType === type) {
                return;
            }

            currentResourceType = type;
            currentCategory = "";
            currentGroup = null;

            updateNavigation(null);
            renderModules();
            updateResourceTypeButtons();
        });

        dom.resourceTypeFilters.appendChild(button);
    });
}

function updateResourceTypeButtons() {
    dom.resourceTypeFilters
        .querySelectorAll(".resource-type-button")
        .forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.resourceType === currentResourceType
            );
        });
}

function initPlatformFilter() {
    dom.platformFilter.replaceChildren();

    const platforms = ["", ...getAllPlatforms()];
    platforms.forEach(platform => {
        const label = platform || "全部";
        const button = createElement("button", "platform-filter-button", label);
        button.type = "button";
        button.setAttribute("aria-pressed", String(currentPlatform === platform));
        button.classList.toggle("active", currentPlatform === platform);

        button.addEventListener("click", () => {
            currentPlatform = platform;
            dom.platformFilter.querySelectorAll(".platform-filter-button").forEach(item => {
                const active = item === button;
                item.classList.toggle("active", active);
                item.setAttribute("aria-pressed", String(active));
            });
            renderModules();
        });

        dom.platformFilter.appendChild(button);
    });
}

/* ==============================
   分类筛选
============================== */

function renderCategoryFilters(list, parentCategory = "") {
    dom.categoryFilters.replaceChildren();

    const categories = [
        ...new Set(
            list
                .map(item => getItemCategory(item, parentCategory))
                .filter(Boolean)
        )
    ];

    const allButton = createElement(
        "button",
        "category-button",
        "全部"
    );

    allButton.type = "button";

    if (!currentCategory) {
        allButton.classList.add("active");
    }

    allButton.addEventListener("click", () => {
        currentCategory = "";
        renderModules();
    });

    dom.categoryFilters.appendChild(allButton);

    categories.forEach(category => {
        const button = createElement(
            "button",
            "category-button",
            category
        );

        button.type = "button";

        if (currentCategory === category) {
            button.classList.add("active");
        }

        button.addEventListener("click", () => {
            currentCategory = category;
            renderModules();
        });

        dom.categoryFilters.appendChild(button);
    });
}

/* ==============================
   模块筛选
============================== */

function isGroup(item) {
    return item.type === "group";
}

function getItemResourceType(item) {
    return item.resourceType || RESOURCE_TYPE.REWRITE;
}

function isGroupAvailable(group) {
    if (!Array.isArray(group.modules)) {
        return false;
    }

    return group.modules.some(item => {
        if (currentPlatform) {
            return getAvailablePlatforms(item).includes(currentPlatform);
        }

        return getAvailablePlatforms(item).length > 0;
    });
}

function getItemCategory(item, parentCategory = "") {
    return item.category || parentCategory || "未分类";
}

function matchSearch(item, keyword, parentCategory = "") {
    if (!keyword) {
        return true;
    }

    const content = [
        item.name,
        item.description,
        item.author,
        getItemCategory(item, parentCategory)
    ].filter(Boolean).join(" ").toLowerCase();

    return content.includes(keyword);
}

function getFilteredModules() {
    const keyword = dom.searchInput.value.trim().toLowerCase();

    if (currentGroup) {
        const group = findCurrentModule(currentGroup);

        if (!group || !isGroup(group)) {
            currentGroup = null;
        } else {
            return group.modules.filter(item => {
                if (currentCategory && getItemCategory(item, group.category) !== currentCategory) {
                    return false;
                }

                if (!matchSearch(item, keyword, group.category)) {
                    return false;
                }

                if (currentPlatform) {
                    return getAvailablePlatforms(item).includes(currentPlatform);
                }

                return getAvailablePlatforms(item).length > 0;
            });
        }
    }

    return getCurrentModules().filter(item => {

        if (currentCategory && item.category !== currentCategory) {
            return false;
        }

        if (!matchSearch(item, keyword)) {
            return false;
        }

        if (isGroup(item)) {
            return isGroupAvailable(item);
        }

        if (currentPlatform) {
            return getAvailablePlatforms(item).includes(currentPlatform);
        }

        return getAvailablePlatforms(item).length > 0;
    });
}

/* ==============================
   模块图标
============================== */

function renderModuleIcon(icon) {
    const container = createElement("div", "module-icon");

    if (typeof icon === "string" && icon.trim()) {
        if (/^(https?:\/\/|data:image\/)/i.test(icon)) {
            const img = document.createElement("img");

            img.src = icon;
            img.alt = "";
            img.loading = "lazy";

            img.addEventListener("error", () => {
                container.replaceChildren();
                container.textContent = "M";
            });

            container.appendChild(img);
        } else {
            container.textContent = icon;
        }
    } else {
        container.textContent = "M";
    }

    return container;
}

/* ==============================
   模块卡片
============================== */

function renderModuleCard(item, parentCategory = "") {
    const group = isGroup(item);
    const itemCategory = getItemCategory(item, parentCategory);

    const card = createElement("article", "module-card");

    const header = createElement("div", "module-card-header");

    header.appendChild(
        renderModuleIcon(replaceGitHubPlaceholder(item.icon))
    );

    const titleWrap = createElement("div", "module-title-wrap");

    titleWrap.appendChild(
        createElement("div", "module-title", item.name)
    );

    titleWrap.appendChild(
        createElement("span", "module-category", itemCategory)
    );

    header.appendChild(titleWrap);


    card.appendChild(header);

    card.appendChild(
        createElement(
            "p",
            "module-description",
            item.description || "暂无简介"
        )
    );

    const platformTags = createElement("div", "module-platform-tags");
    const availablePlatforms = group
        ? getGroupPlatforms(item)
        : getAvailablePlatforms(item);
    availablePlatforms.forEach(platform => {
        platformTags.appendChild(
            createElement("span", "module-platform-tag", platform)
        );
    });
    if (platformTags.childElementCount) {
        card.appendChild(platformTags);
    }

    const meta = createElement("div", "module-meta");

    if (item.updated) {
        meta.appendChild(
            createElement("span", "module-updated", `◷ ${item.updated}`)
        );
    }

    card.appendChild(meta);

    const actions = createElement("div", "module-actions");

    if (group) {
        const submoduleCount = Array.isArray(item.modules)
            ? item.modules.length
            : 0;
        const resourceTypeName = RESOURCE_TYPE_NAME[getItemResourceType(item)] || "模块";
        const enterButton = createElement(
            "button",
            "btn-primary group-enter-button",
            `${resourceTypeName}（${submoduleCount}）`
        );

        enterButton.type = "button";

        enterButton.addEventListener("click", () => {
            enterGroup(item);
        });

        actions.appendChild(enterButton);

        card.addEventListener("click", event => {
            if (!event.target.closest("button")) {
                enterGroup(item);
            }
        });
    } else {
        const detailButton = createElement(
            "button",
            "btn-secondary",
            "详情"
        );

        detailButton.type = "button";

        detailButton.addEventListener("click", () => {
            openModal(item, currentResourceType, parentCategory);
        });

        const importButton = createElement(
            "button",
            "btn-primary",
            "导入"
        );

        importButton.type = "button";

        importButton.addEventListener("click", () => {
            handleQuickImport(item, currentResourceType);
        });

        actions.append(detailButton, importButton);
    }

    card.appendChild(actions);

    return card;
}

/* ==============================
   渲染模块列表
============================== */

function renderModules() {
    const topLevelModules = getCurrentModules();

    const list = getFilteredModules();
    const moduleCount = countLeafModules(topLevelModules);

    const parentGroup = currentGroup
        ? findCurrentModule(currentGroup)
        : null;

    if (currentGroup && parentGroup) {
        const availableChildren = parentGroup.modules.filter(item => {
            return currentPlatform
                ? getAvailablePlatforms(item).includes(currentPlatform)
                : getAvailablePlatforms(item).length > 0;
        });
        renderCategoryFilters(availableChildren, parentGroup.category || "");
    } else {
        renderCategoryFilters(topLevelModules);
    }

    dom.moduleGrid.replaceChildren();

    list.forEach(item => {
        dom.moduleGrid.appendChild(
            renderModuleCard(item, parentGroup?.category || "")
        );
    });

    dom.emptyState.hidden = list.length > 0;

    const total = currentGroup
        ? currentGroupModulesCount()
        : moduleCount;

    dom.totalCount.textContent = total;
    dom.resultCount.textContent = list.length;
    const filteredModuleCount = document.getElementById("filteredModuleCount");
    if (filteredModuleCount) {
        filteredModuleCount.textContent = countLeafModules(list);
    }

    const resourceTypeName = RESOURCE_TYPE_NAME[currentResourceType] || "模块";
    const moduleHeading = document.getElementById("moduleListHeading");
    if (moduleHeading) {
        moduleHeading.textContent = `${resourceTypeName}列表`;
    }

    const filteredModuleType = document.getElementById("filteredModuleType");
    if (filteredModuleType) {
        filteredModuleType.textContent = resourceTypeName;
    }

    const childResourceTypeName = parentGroup
        ? RESOURCE_TYPE_NAME[getItemResourceType(parentGroup)] || resourceTypeName
        : resourceTypeName;

    dom.resultSummary.textContent = currentGroup
        ? `${parentGroup?.name || "当前分组"} · 共 ${list.length} 个子${childResourceTypeName}`
        : `共找到 ${list.length} 个${resourceTypeName}`;

    renderBreadcrumb();
}

function countLeafModules(items) {
    return items.reduce((count, item) => {
        if (isGroup(item) && Array.isArray(item.modules)) {
            return count + countLeafModules(item.modules);
        }

        return count + 1;
    }, 0);
}

function currentGroupModulesCount() {
    const group = findCurrentModule(currentGroup);

    return group && Array.isArray(group.modules)
        ? countLeafModules(group.modules)
        : 0;
}

/* ==============================
   大模块导航
============================== */

function updateNavigation(groupId, push = true) {
    const state = {
        groupId: groupId || null
    };

    const url = new URL(location.href);

    if (groupId) {
        url.hash = `group=${encodeURIComponent(groupId)}`;
    } else {
        url.hash = "";
    }

    if (push) {
        history.pushState(state, "", url);
    } else {
        history.replaceState(state, "", url);
    }
}

function enterGroup(group) {
    if (!isGroup(group)) {
        return;
    }

    currentGroup = group.id;
    currentCategory = "";

    updateNavigation(group.id);
    renderModules();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

function leaveGroup() {
    currentGroup = null;
    currentCategory = "";

    updateNavigation(null);
    renderModules();
}

function renderBreadcrumb() {
    dom.breadcrumb.replaceChildren();

    if (!currentGroup) {
        dom.breadcrumb.hidden = true;
        return;
    }

    dom.breadcrumb.hidden = false;

    const home = createElement("a", "", "首页");
    home.href = "./";

    home.addEventListener("click", event => {
        event.preventDefault();
        leaveGroup();
    });

    dom.breadcrumb.appendChild(home);

    dom.breadcrumb.appendChild(
        createElement("span", "breadcrumb-separator", "/")
    );

    const group = findCurrentModule(currentGroup);

    if (group) {
        dom.breadcrumb.appendChild(
            createElement(
                "span",
                "breadcrumb-current",
                group.name
            )
        );
    }
}

function initNavigation() {
    const groupId = decodeURIComponent(
        location.hash.replace(/^#group=/, "")
    );

    const group = findCurrentModule(groupId);
    const validGroup = group && isGroup(group) ? group : null;

    currentGroup = validGroup ? validGroup.id : null;

    history.replaceState(
        { groupId: currentGroup },
        "",
        location.href
    );

    window.addEventListener("popstate", event => {
        const state = event.state;

        if (state && state.groupId) {
            const group = findCurrentModule(state.groupId);
            currentGroup = group && isGroup(group) ? group.id : null;
        } else {
            currentGroup = null;
        }

        renderModules();
    });
}

/* ==============================
   详情弹窗
============================== */

function openModal(item, resourceType, parentCategory = "") {
    currentModalModule = item;
    currentModalResourceType = resourceType;
    currentModalPlatform = "";

    dom.modalCategory.textContent = item.category || parentCategory || "模块详情";
    dom.modalTitle.textContent = item.name;
    dom.modalDescription.textContent = item.description || "暂无简介";
    dom.modalAuthor.textContent =
        replaceGitHubPlaceholder(item.author) || "未知作者";
    dom.modalUpdated.textContent = item.updated || "未知";

    dom.modalPlatforms.replaceChildren();

    const platforms = getAvailablePlatforms(item);

    platforms.forEach(platform => {
        const button = createElement(
            "button",
            "modal-platform-button",
            platform
        );

        button.type = "button";

        button.addEventListener("click", () => {
            currentModalPlatform = platform;

            dom.modalPlatforms
                .querySelectorAll(".modal-platform-button")
                .forEach(element => {
                    element.classList.toggle(
                        "active",
                        element === button
                    );
                });

            updateModalButtons();
        });

        dom.modalPlatforms.appendChild(button);
    });

    if (platforms.length === 1) {
        currentModalPlatform = platforms[0];

        dom.modalPlatforms
            .querySelector(".modal-platform-button")
            ?.classList.add("active");
    }

    dom.modalHint.textContent = platforms.length
        ? "选择客户端后，可以复制资源链接或直接导入。"
        : "当前模块没有可用的客户端链接。";

    updateModalButtons();

    dom.modalBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
}

function updateModalButtons() {
    const link = currentModalModule
        ? getModuleLink(currentModalModule, currentModalPlatform)
        : "";

    dom.modalCopy.disabled = !link;
    dom.modalImport.disabled = !link;

    if (!currentModalPlatform) {
        dom.modalHint.textContent = "请先选择客户端。";
    }
}

function closeModal() {
    dom.modalBackdrop.hidden = true;
    document.body.style.overflow = "";

    currentModalModule = null;
    currentModalResourceType = "";
    currentModalPlatform = "";
}

function initModal() {
    dom.modalClose.addEventListener("click", closeModal);
    dom.modalCancel.addEventListener("click", closeModal);

    dom.modalBackdrop.addEventListener("click", event => {
        if (event.target === dom.modalBackdrop) {
            closeModal();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !dom.modalBackdrop.hidden) {
            closeModal();
        }
    });

    dom.modalCopy.addEventListener("click", async () => {
        if (!currentModalModule || !currentModalPlatform) {
            return;
        }

        if (!ensureGitHubConfigured(currentModalModule, currentModalPlatform)) {
            return;
        }

        const link = getModuleLink(
            currentModalModule,
            currentModalPlatform
        );

        await copyText(link);
    });

    dom.modalImport.addEventListener("click", () => {
        if (!currentModalModule || !currentModalPlatform) {
            return;
        }

        if (!ensureGitHubConfigured(currentModalModule, currentModalPlatform)) {
            return;
        }

        const importUrl = getImportUrl(
            currentModalModule,
            currentModalPlatform,
            currentModalResourceType
        );

        if (importUrl) {
            window.location.href = importUrl;
        }
    });
}

/* ==============================
   快捷导入
============================== */

function handleQuickImport(item, resourceType) {
    if (!ensureGitHubConfigured(item, currentPlatform)) {
        return;
    }

    const platforms = getAvailablePlatforms(item);

    if (!platforms.length) {
        showToast("当前模块没有可用的导入链接");
        return;
    }

    if (currentPlatform && platforms.includes(currentPlatform)) {
        const importUrl = getImportUrl(
            item,
            currentPlatform,
            resourceType
        );

        if (importUrl) {
            window.location.href = importUrl;
        }

        return;
    }

    if (platforms.length === 1) {
        const importUrl = getImportUrl(
            item,
            platforms[0],
            resourceType
        );

        if (importUrl) {
            window.location.href = importUrl;
        }

        return;
    }

    openModal(item, resourceType);
}

/* ==============================
   复制链接
============================== */

async function copyText(text) {
    if (!text) {
        showToast("没有可复制的链接");
        return;
    }

    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
        } else {
            const textarea = document.createElement("textarea");

            textarea.value = text;
            textarea.style.position = "fixed";
            textarea.style.opacity = "0";

            document.body.appendChild(textarea);
            textarea.select();

            const success = document.execCommand("copy");

            textarea.remove();

            if (!success) {
                throw new Error("复制失败");
            }
        }

        showToast("链接已复制");
    } catch (error) {
        showToast("复制失败，请检查浏览器权限");
    }
}

/* ==============================
   搜索
============================== */

function initSearch() {
    dom.searchInput.addEventListener("input", () => {
        renderModules();
    });
}

/* ==============================
   深色模式
============================== */

function initTheme() {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    let themeMode = localStorage.getItem(STORAGE_KEYS.THEME) || "system";

    if (!["light", "dark", "system"].includes(themeMode)) {
        themeMode = "system";
    }

    const applyTheme = () => {
        const theme = themeMode === "system"
            ? (media.matches ? "dark" : "light")
            : themeMode;

        document.documentElement.dataset.theme = theme;
        updateThemeButton(themeMode, theme);
    };

    applyTheme();

    dom.themeButton.addEventListener("click", () => {
        const modes = ["system", "dark", "light"];
        themeMode = modes[(modes.indexOf(themeMode) + 1) % modes.length];
        localStorage.setItem(STORAGE_KEYS.THEME, themeMode);
        applyTheme();
    });

    const handleSystemThemeChange = () => {
        if (themeMode === "system") {
            applyTheme();
        }
    };

    if (media.addEventListener) {
        media.addEventListener("change", handleSystemThemeChange);
    } else if (media.addListener) {
        media.addListener(handleSystemThemeChange);
    }
}

function updateThemeButton(mode, theme) {
    const icons = {
        system: "◐",
        light: "☀",
        dark: "☾"
    };
    const labels = {
        system: "跟随系统",
        light: "浅色模式",
        dark: "深色模式"
    };

    dom.themeButton.textContent = icons[mode];
    dom.themeButton.setAttribute("aria-label", `当前：${labels[mode]}，点击切换主题`);
    dom.themeButton.title = `当前：${labels[mode]}`;
}

/* ==============================
   初始化
============================== */

function preventPageZoom() {
    const preventZoom = event => event.preventDefault();

    document.addEventListener("gesturestart", preventZoom, { passive: false });
    document.addEventListener("gesturechange", preventZoom, { passive: false });
    document.addEventListener("gestureend", preventZoom, { passive: false });
    document.addEventListener("touchmove", event => {
        if (event.touches.length > 1) {
            event.preventDefault();
        }
    }, { passive: false });
}

function initBackToTop() {
    const updateVisibility = () => {
        dom.backToTop.classList.toggle("show", window.scrollY > 420);
    };

    window.addEventListener("scroll", updateVisibility, { passive: true });
    dom.backToTop.addEventListener("click", () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });

    updateVisibility();
}

function initStickyControls() {
    const stickyControls = document.querySelector(".module-sticky-controls");
    if (!stickyControls) return;

    const updateStickyState = () => {
        const isStuck = Math.abs(stickyControls.getBoundingClientRect().top) < 1;
        stickyControls.classList.toggle("is-stuck", isStuck);
    };

    window.addEventListener("scroll", updateStickyState, { passive: true });
    window.addEventListener("resize", updateStickyState);
    updateStickyState();
}

function initResourceTypeTabs() {
    const tabs = dom.resourceTypeFilters;
    if (!tabs) return;

    let startTimer = null;
    let stopTimer = null;

    const isAvailable = () =>
        !tabs.hidden && tabs.querySelectorAll(".resource-type-button").length > 1;

    const positionCollapsedTabs = () => {
        const backToTopRect = dom.backToTop.getBoundingClientRect();
        const tabSize = window.matchMedia("(max-width: 600px)").matches ? 42 : 44;
        const right = Math.max(8, window.innerWidth - backToTopRect.right);
        const top = Math.min(
            window.innerHeight - tabSize - 8,
            backToTopRect.bottom + 20
        );
        tabs.style.top = `${Math.max(8, top)}px`;
        tabs.style.right = `${right}px`;
    };

    const collapseTabs = () => {
        if (!isAvailable()) return;
        positionCollapsedTabs();
        tabs.classList.add("is-scrolling");
    };

    const expandTabs = () => {
        tabs.classList.remove("is-scrolling");
        tabs.style.removeProperty("top");
        tabs.style.removeProperty("right");
    };

    window.addEventListener("scroll", () => {
        if (!isAvailable()) return;

        clearTimeout(stopTimer);

        if (!tabs.classList.contains("is-scrolling")) {
            if (!startTimer) {
                startTimer = setTimeout(() => {
                    startTimer = null;
                    collapseTabs();
                }, 80);
            }
        } else {
            positionCollapsedTabs();
        }

        stopTimer = setTimeout(() => {
            clearTimeout(startTimer);
            startTimer = null;
            expandTabs();
        }, 650);
    }, { passive: true });

    window.addEventListener("resize", () => {
        if (tabs.classList.contains("is-scrolling")) {
            positionCollapsedTabs();
        }
    });
}

function init() {
    preventPageZoom();
    initBackToTop();
    initStickyControls();
    initGitHubSettings();
    initResourceTypeFilters();
    initResourceTypeTabs();
    initPlatformFilter();
    initSearch();
    initModal();
    initTheme();
    initNavigation();

    renderModules();
}

init();