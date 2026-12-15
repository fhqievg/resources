/*
 * 模块资料配置：只需修改下方三个模块数组，无需改动 HTML/CSS。
 *
 * 【字段说明】
 * id          模块唯一标识，不同模块不能重复。
 * name        模块名称，显示在网页卡片及详情中。
 * category    模块分类，用于分类筛选。
 * description 模块简介，用于介绍模块的主要功能。
 * author      模块作者。
 * updated     最后更新时间，格式为 YYYY-MM-DD。
 * icon        模块图标，支持文字、图片 URL 或空字符串。
 *             文字示例："微"
 *             图片示例："https://example.com/icon.png"
 *             空字符串：使用网页默认图标。
 *
 * type        模块类型。
 *             "group"：大模块入口，点击后进入子模块列表。
 *             不填写：普通模块，直接提供导入入口。
 *
 * modules     子模块列表，仅用于 type 为 "group" 的大模块。
 *             子模块使用与普通模块相同的字段配置，
 *             包括 id、name、description、author、updated、
 *             icon、url 和 links。
 *             子模块继承所属大模块的 resourceType，
 *             不需要单独配置 resourceType。
 *             暂时只支持两级结构，不支持继续嵌套 group。
 *
 * resourceType Quantumult X 远程资源类型。
 *             用于指定模块所属的资源分类。
 *             支持 RESOURCE_TYPE 中定义的类型：
 *             RESOURCE_TYPE.REWRITE：重写（rewrite_remote）。
 *             RESOURCE_TYPE.FILTER：分流（filter_remote）。
 *             RESOURCE_TYPE.CONFIG：配置文件（config）。
 *             不填写时，默认使用 RESOURCE_TYPE.REWRITE。
 *             仅在顶层普通模块或大模块中配置。
 *
 * url         通用导入链接，所有支持平台共用同一个链接。
 *
 * links       平台独立导入链接，可以为不同客户端分别配置链接。
 *             使用 PLATFORM 中对应平台的 name 作为键。
 *
 *             示例：
 *             links: {
 *                 [PLATFORM.QX.name]: "Quantumult X 的链接",
 *                 [PLATFORM.SR.name]: "Shadowrocket 的链接"
 *             }
 *
 * 【链接使用规则】
 * 1. 只配置 url：默认支持 PLATFORM 中定义的全部平台。
 * 2. 只配置 links：根据 links 中的 Key 判断支持的平台。
 * 3. 同时配置 url 和 links：优先使用 links 中当前平台的非空链接，
 *    如果没有，则回退到 url。
 * 4. 不配置 url 和 links：不提供导入入口。
 *
 * 【平台配置】
 * PLATFORM 用于定义支持的客户端。
 * name：平台名称，用于网页显示及匹配模块链接。
 * urlScheme：平台导入 URL Scheme。
 *             可以直接填写字符串，也可以根据 resourceType
 *             分别配置不同的 URL Scheme。
 * 网页根据平台 name 映射到对应的 PLATFORM 配置，
 * 再根据 resourceType 获取对应的 urlScheme。
 *
 * 【GitHub 占位符】
 * GITHUB_PLACEHOLDER 用于统一定义 GitHub 链接中的占位符。
 *
 * GITHUB_PLACEHOLDER.USER：GitHub 用户名。
 * GITHUB_PLACEHOLDER.REPO：GitHub 仓库名称。
 *
 * 网页会自动读取设置中保存的 GitHub 信息并替换占位符。
 *
 * ============================================================
 */

const RESOURCE_TYPE = {
    REWRITE: "rewrite_remote",
    FILTER: "filter_remote",
    CONFIG: "config"
};

const RESOURCE_TYPE_NAME = {
    [RESOURCE_TYPE.REWRITE]: "重写",
    [RESOURCE_TYPE.FILTER]: "分流",
    [RESOURCE_TYPE.CONFIG]: "配置文件"
};

const PLATFORM = {
    QX: {
        "name": "QuantumultX",
        "urlScheme": {
            [RESOURCE_TYPE.REWRITE]: "quantumult-x:///add-resource?remote-resource=",
            [RESOURCE_TYPE.FILTER]: "quantumult-x:///add-resource?remote-resource=",
            [RESOURCE_TYPE.CONFIG]: "quantumult-x:///update-configuration?remote-resource=",
        },
    },
    SR: {
        "name": "Shadowrocket",
        "urlScheme": "shadowrocket://install?module="
    }
};

const GITHUB_PLACEHOLDER = {
    USER: "{user}",
    REPO: "{repo}"
};

const CATEGORY = [
    "基础",
    "web",
    "影音",
    "社交",
    "导航",
    "购物",
    "其他",
    "AI",
    "娱乐"
];

const modulesRewrite = [
    {
        id: "removeAdRewrite",
        name: "去广告基础相关",
        category: CATEGORY[0],
        description: "基础及合集，导入其他重写时必须导入【去广告 - 基础】，否则会存在部分失效的情况",
        author: GITHUB_PLACEHOLDER.USER,
        updated: "2026-12-06",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/Advertising.png",
        type: "group",
        resourceType: RESOURCE_TYPE.REWRITE,
        modules: [
            {
                id: "removeAdBasicRewrite",
                name: "去广告 - 基础",
                description: "基础",
                author: GITHUB_PLACEHOLDER.USER,
                updated: "2026-12-06",
                icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/Advertising.png",
                links: {
                    [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/rewrites/removeAdBasic.snippet`
                }
            },
            {
                id: "removeAdCollectionRewrite",
                name: "去广告 - 合集",
                description: "常用App合集",
                author: GITHUB_PLACEHOLDER.USER,
                updated: "2026-12-06",
                icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/Advertising.png",
                links: {
                    [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/rewrites/removeAd.snippet`
                }
            }
        ]
    },
    {
        id: "webRewrite",
        name: "网页去广告",
        category: CATEGORY[1],
        description: "网页去广告",
        author: GITHUB_PLACEHOLDER.USER,
        updated: "2026-12-13",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/Advertising.png",
        resourceType: RESOURCE_TYPE.REWRITE,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/rewrites/web.snippet`
        }
    },
    {
        id: "youtubeRewrite",
        name: "YouTube合集",
        category: CATEGORY[2],
        description: "去广告(iOS>=15)、去除首页shorts区块、字幕(默认单语简体中文)",
        author: "Maasea ZenmoFeiShi",
        updated: "2026-12-13",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/YouTube.png",
        resourceType: RESOURCE_TYPE.REWRITE,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/rewrites/youtube.snippet`
        }
    },
    {
        id: "redditRewrite",
        name: "Reddit合集",
        category: CATEGORY[3],
        description: "App自动翻译、去推广",
        author: GITHUB_PLACEHOLDER.USER,
        updated: "2026-12-13",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/reddit.png",
        resourceType: RESOURCE_TYPE.REWRITE,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/rewrites/reddit.snippet`
        }
    },
    {
        id: "amapRewrite",
        name: "高德地图",
        category: CATEGORY[4],
        description: "导航就应该简单点",
        author: GITHUB_PLACEHOLDER.USER,
        updated: "2026-12-13",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/Telegram.png",
        resourceType: RESOURCE_TYPE.REWRITE,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/rewrites/amap.snippet`
        }
    },
    {
        id: "sinaWebRewrite",
        name: "新浪微博",
        category: CATEGORY[3],
        description: "轻享版优化",
        author: GITHUB_PLACEHOLDER.USER,
        updated: "2026-12-13",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/Weibo.png",
        resourceType: RESOURCE_TYPE.REWRITE,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/rewrites/weibo.snippet`
        }
    },
    {
        id: "caiNiaoRewrite",
        name: "菜鸟",
        category: CATEGORY[5],
        description: "去广告及优化",
        author: GITHUB_PLACEHOLDER.USER,
        updated: "2026-12-13",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/Apeach.png",
        resourceType: RESOURCE_TYPE.REWRITE,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/rewrites/caiNiao.snippet`
        }
    },
    {
        id: "simpleVideoRewrite",
        name: "三方影视",
        category: CATEGORY[2],
        description: "去广告及优化",
        author: GITHUB_PLACEHOLDER.USER,
        updated: "2026-12-13",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/bilibili_2.png",
        resourceType: RESOURCE_TYPE.REWRITE,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/rewrites/simpleVideo.snippet`
        }
    },
    {
        id: "bilibiliRewrite",
        name: "哔哩哔哩",
        category: CATEGORY[2],
        description: "干杯",
        author: "RuCu6",
        updated: "2026-12-13",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/bilibili_3.png",
        resourceType: RESOURCE_TYPE.REWRITE,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/rewrites/bilibili.snippet`
        }
    },
    {
        id: "wechatRewrite",
        name: "微信合集",
        category: CATEGORY[3],
        description: "去gzh文章底部广告及商品推广、解除外链限制",
        author: "vipic/grocery Rucu6",
        updated: "2026-12-13",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/WeChat.png",
        resourceType: RESOURCE_TYPE.REWRITE,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/rewrites/wechat.snippet`
        }
    },
    {
        id: "xRewrite",
        name: "X合集",
        category: CATEGORY[3],
        description: "网页去广告",
        author: "fmz200",
        updated: "2026-12-13",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/X.png",
        resourceType: RESOURCE_TYPE.REWRITE,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/rewrites/x.snippet`
        }
    },
    {
        id: "gAuthRewrite",
        name: "github访问特定仓库",
        category: CATEGORY[6],
        description: "授权访问特定仓库",
        author: GITHUB_PLACEHOLDER.USER,
        updated: "2026-12-15",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/GitHub.png",
        resourceType: RESOURCE_TYPE.REWRITE,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/rewrites/auth.snippet`
        }
    },
    {
        id: "vipUnlockRewrite",
        name: "VIP解锁",
        category: CATEGORY[6],
        description: "拦截100(<=3.0.2，版本ID:847028887)、Nicegram(<=1.0.7)、xmind思维导图(解锁订阅到2030年)",
        author: "Maasea、id77/QuantumultX、I-am-R-E/Functional-Store-Hub、RuCu6、ZenmoFeiShi",
        updated: "2026-12-13",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/Unlock.png",
        resourceType: RESOURCE_TYPE.REWRITE,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/rewrites/vipUnlock.snippet`
        }
    }
];

const modulesFilter = [
    {
        id: "TelegramFilter",
        name: "Telegram",
        category: CATEGORY[3],
        description: "Telegram分流",
        author: GITHUB_PLACEHOLDER.USER,
        updated: "2026-12-13",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/Telegram_X.png",
        resourceType: RESOURCE_TYPE.FILTER,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/list/telegram.list`
        }
    },
    {
        id: "TikTokFilter",
        name: "TikTok",
        category: CATEGORY[2],
        description: "TikTok分流",
        author: GITHUB_PLACEHOLDER.USER,
        updated: "2026-12-13",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/TikTok_2.png",
        resourceType: RESOURCE_TYPE.FILTER,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/list/tiktok.list`
        }
    },
    {
        id: "RedditFilter",
        name: "Reddit",
        category: CATEGORY[3],
        description: "Reddit分流",
        author: GITHUB_PLACEHOLDER.USER,
        updated: "2026-12-13",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/reddit.png",
        resourceType: RESOURCE_TYPE.FILTER,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/list/reddit.list`
        }
    },
    {
        id: "openAIFilter",
        name: "ChatGPT-OpenAI",
        category: CATEGORY[7],
        description: "ChatGPT分流",
        author: GITHUB_PLACEHOLDER.USER,
        updated: "2026-12-13",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/ChatGPT.png",
        resourceType: RESOURCE_TYPE.FILTER,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/list/openAI.list`
        }
    },
    {
        id: "MetaFilter",
        name: "Meta",
        category: CATEGORY[3],
        description: "Facebook、Instagram、Threads分流",
        author: GITHUB_PLACEHOLDER.USER,
        updated: "2026-12-13",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/Meta.png",
        resourceType: RESOURCE_TYPE.FILTER,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/list/meta.list`
        }
    },
    {
        id: "DiscordFilter",
        name: "Discord",
        category: CATEGORY[3],
        description: "Discord分流",
        author: GITHUB_PLACEHOLDER.USER,
        updated: "2026-12-13",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/Discord.png",
        resourceType: RESOURCE_TYPE.FILTER,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/list/discord.list`
        }
    },
    {
        id: "SteamFilter",
        name: "Steam",
        category: CATEGORY[8],
        description: "Steam分流",
        author: GITHUB_PLACEHOLDER.USER,
        updated: "2026-12-13",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/Steam.png",
        resourceType: RESOURCE_TYPE.FILTER,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/list/steam.list`
        }
    },
    {
        id: "iptvFilter",
        name: "IPTV",
        category: CATEGORY[2],
        description: "澳门、香港、台湾以及一些直连分流",
        author: GITHUB_PLACEHOLDER.USER,
        updated: "2026-12-13",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/bilibili_3.png",
        resourceType: RESOURCE_TYPE.FILTER,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/list/iptv.list`
        }
    },
    {
        id: "overseasVideoFilter",
        name: "海外影视",
        category: CATEGORY[2],
        description: "国外影视域名及ip分流",
        author: GITHUB_PLACEHOLDER.USER,
        updated: "2026-12-13",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/Streaming!CN.png",
        resourceType: RESOURCE_TYPE.FILTER,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/list/overseasVideo.list`
        }
    },
    {
        id: "embyFilter",
        name: "Emby",
        category: CATEGORY[2],
        description: "emby分流",
        author: GITHUB_PLACEHOLDER.USER,
        updated: "2026-12-13",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/Emby.png",
        resourceType: RESOURCE_TYPE.FILTER,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/list/emby.list`
        }
    },
    {
        id: "PornVideoFilter",
        name: "PornVideo",
        category: CATEGORY[2],
        description: "porn分流",
        author: GITHUB_PLACEHOLDER.USER,
        updated: "2026-12-13",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/Airport.png",
        resourceType: RESOURCE_TYPE.FILTER,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/list/pornVideo.list`
        }
    },
    {
        id: "domainFallBackFilter",
        name: "故障转移",
        category: CATEGORY[6],
        description: "故障自动切换",
        author: GITHUB_PLACEHOLDER.USER,
        updated: "2026-12-13",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/Bypass.png",
        resourceType: RESOURCE_TYPE.FILTER,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/list/domainFallBack.list`
        }
    },
    {
        id: "domainProxyFilter",
        name: "全球",
        category: CATEGORY[6],
        description: "一些国外网站",
        author: GITHUB_PLACEHOLDER.USER,
        updated: "2026-12-13",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/Area.png",
        resourceType: RESOURCE_TYPE.FILTER,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/list/domainProxy.list`
        }
    },
    {
        id: "simpleVideoFilter",
        name: "三方影视",
        category: CATEGORY[2],
        description: "三方影视域名及ip分流",
        author: GITHUB_PLACEHOLDER.USER,
        updated: "2026-12-13",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/bilibili_2.png",
        resourceType: RESOURCE_TYPE.FILTER,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/list/simpleVideo.list`
        }
    },
    {
        id: "domainDirectFilter",
        name: "直连",
        category: CATEGORY[2],
        description: "直连域名及ip分流",
        author: GITHUB_PLACEHOLDER.USER,
        updated: "2026-12-13",
        icon: "https://raw.githubusercontent.com/fhqievg/rules/main/quanx/icons/list/Proxy.png",
        resourceType: RESOURCE_TYPE.FILTER,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/list/domainDirect.list`
        }
    }
];

const modulesConfig = [
    {
        id: "config",
        name: "自用配置",
        category: CATEGORY[0],
        description: "自用配置",
        author: GITHUB_PLACEHOLDER.USER,
        updated: "2026-12-13",
        icon: "配",
        resourceType: RESOURCE_TYPE.CONFIG,
        links: {
            [PLATFORM.QX.name]: `https://raw.githubusercontent.com/${GITHUB_PLACEHOLDER.USER}/${GITHUB_PLACEHOLDER.REPO}/main/${PLATFORM.QX.name}/quantumultX.conf`
        }
    }
];