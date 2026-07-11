import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import { Pool } from "pg"
import bcrypt from "bcryptjs"

const pool = new Pool({
  connectionString: process.env.DATABASE_URL!,
  max: 5,
})
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log("🌱 Seeding database...")

  // ========== Roles ==========
  const superAdminRole = await prisma.role.upsert({
    where: { name: "SUPER_ADMIN" },
    update: {},
    create: {
      name: "SUPER_ADMIN",
      label: "超级管理员",
      description: "拥有所有权限",
      permissions: JSON.stringify([
        "dashboard:view",
        "products:view", "products:create", "products:edit", "products:delete",
        "news:view", "news:create", "news:edit", "news:delete",
        "banners:view", "banners:create", "banners:edit", "banners:delete",
        "contacts:view", "contacts:edit",
        "messages:view", "messages:delete",
        "admins:view", "admins:create", "admins:edit", "admins:delete",
        "roles:view", "roles:edit",
        "settings:view", "settings:edit",
        "logs:view",
        "downloads:view", "downloads:create", "downloads:edit", "downloads:delete",
      ]),
    },
  })

  const adminRole = await prisma.role.upsert({
    where: { name: "ADMIN" },
    update: {},
    create: {
      name: "ADMIN",
      label: "管理员",
      description: "管理内容、产品和用户",
      permissions: JSON.stringify([
        "dashboard:view",
        "products:view", "products:create", "products:edit",
        "news:view", "news:create", "news:edit",
        "banners:view", "banners:create", "banners:edit",
        "contacts:view", "contacts:edit",
        "messages:view",
        "downloads:view", "downloads:create", "downloads:edit",
      ]),
    },
  })

  const editorRole = await prisma.role.upsert({
    where: { name: "EDITOR" },
    update: {},
    create: {
      name: "EDITOR",
      label: "编辑",
      description: "编辑内容和产品",
      permissions: JSON.stringify([
        "dashboard:view",
        "products:view", "products:edit",
        "news:view", "news:create", "news:edit",
        "downloads:view", "downloads:edit",
      ]),
    },
  })

  console.log("✅ Roles created")

  // ========== Admin Users ==========
  const hashedPassword = await bcrypt.hash("admin123", 12)

  const admin = await prisma.admin.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      email: "admin@smartproducts.com",
      password: hashedPassword,
      roleId: superAdminRole.id,
      isActive: true,
    },
  })

  await prisma.admin.upsert({
    where: { username: "editor" },
    update: {},
    create: {
      username: "editor",
      email: "editor@smartproducts.com",
      password: hashedPassword,
      roleId: editorRole.id,
      isActive: true,
    },
  })

  console.log("✅ Admin users created (admin/admin123, editor/admin123)")

  // ========== Categories ==========
  const cleanerCat = await prisma.category.upsert({
    where: { slug_type: { slug: "window-cleaner", type: "PRODUCT" } },
    update: {},
    create: {
      name: "智能擦窗机",
      nameEn: "Window Cleaners",
      slug: "window-cleaner",
      description: "各种型号的智能擦窗机产品",
      descriptionEn: "Various models of intelligent window cleaner products",
      type: "PRODUCT",
      sort: 1,
    },
  })

  const mowerCat = await prisma.category.upsert({
    where: { slug_type: { slug: "lawn-mower", type: "PRODUCT" } },
    update: {},
    create: {
      name: "除草机",
      nameEn: "Lawn Mowers",
      slug: "lawn-mower",
      description: "各种型号的除草机产品",
      descriptionEn: "Various models of lawn mower products",
      type: "PRODUCT",
      sort: 2,
    },
  })

  const downloadCat = await prisma.category.upsert({
    where: { slug_type: { slug: "manuals", type: "DOWNLOAD" } },
    update: {},
    create: {
      name: "产品说明书",
      nameEn: "Product Manuals",
      slug: "manuals",
      type: "DOWNLOAD",
      sort: 1,
    },
  })

  await prisma.category.upsert({
    where: { slug_type: { slug: "software", type: "DOWNLOAD" } },
    update: {},
    create: {
      name: "软件驱动",
      nameEn: "Software Drivers",
      slug: "software",
      type: "DOWNLOAD",
      sort: 2,
    },
  })

  const newsCat = await prisma.category.upsert({
    where: { slug_type: { slug: "company-news", type: "NEWS" } },
    update: {},
    create: {
      name: "公司新闻",
      nameEn: "Company News",
      slug: "company-news",
      type: "NEWS",
      sort: 1,
    },
  })

  await prisma.category.upsert({
    where: { slug_type: { slug: "product-news", type: "NEWS" } },
    update: {},
    create: {
      name: "产品动态",
      nameEn: "Product Updates",
      slug: "product-news",
      type: "NEWS",
      sort: 2,
    },
  })

  await prisma.category.upsert({
    where: { slug_type: { slug: "industry-news", type: "NEWS" } },
    update: {},
    create: {
      name: "行业资讯",
      nameEn: "Industry News",
      slug: "industry-news",
      type: "NEWS",
      sort: 3,
    },
  })

  console.log("✅ Categories created")

  // ========== Products ==========
  const products = [
    {
      slug: "window-cleaner-pro-2000",
      name: "智能擦窗机 Pro 2000",
      nameEn: "Window Cleaner Pro 2000",
      description: "旗舰级智能擦窗机，搭载AI路径规划，适用于各种玻璃表面",
      descriptionEn: "Flagship intelligent window cleaner with AI path planning, suitable for all glass surfaces",
      content: `<h2>智能擦窗机 Pro 2000</h2>
<p>Pro 2000 是我们的旗舰产品，采用最新的AI智能路径规划算法，能自动识别窗户边缘和障碍物，实现高效、全面的清洁覆盖。</p>
<h3>核心优势</h3>
<ul><li>AI智能路径规划，清洁效率提升50%</li><li>超强吸力可达3800Pa，轻松吸附各种玻璃表面</li><li>超薄机身仅7.2cm，适用于各种窗框</li><li>APP远程控制，实时查看清洁进度</li><li>自动回充，持久续航</li></ul>`,
      contentEn: `<h2>Window Cleaner Pro 2000</h2>
<p>The Pro 2000 is our flagship product, featuring the latest AI smart path planning algorithm that automatically detects window edges and obstacles for efficient, comprehensive cleaning coverage.</p>
<h3>Key Advantages</h3>
<ul><li>AI path planning, 50% faster cleaning efficiency</li><li>3800Pa super suction, easily adheres to all glass surfaces</li><li>Ultra-thin 7.2cm body fits all window frames</li><li>APP remote control with real-time cleaning progress</li><li>Auto-recharge for extended runtime</li></ul>`,
      type: "WINDOW_CLEANER",
      categoryId: cleanerCat.id,
      model: "PRO-2000",
      brand: "SmartClean",
      price: 2999,
      specs: JSON.stringify([
        { key: "产品型号", value: "PRO-2000" },
        { key: "额定功率", value: "100W" },
        { key: "清洁面积", value: "200m²" },
        { key: "电池容量", value: "5000mAh" },
        { key: "产品重量", value: "2.5kg" },
        { key: "噪音等级", value: "< 55dB" },
        { key: "充电时间", value: "2小时" },
        { key: "机身厚度", value: "7.2cm" },
      ]),
      specsEn: JSON.stringify([
        { key: "Model", value: "PRO-2000" },
        { key: "Power", value: "100W" },
        { key: "Cleaning Area", value: "200m²" },
        { key: "Battery", value: "5000mAh" },
        { key: "Weight", value: "2.5kg" },
        { key: "Noise Level", value: "< 55dB" },
        { key: "Charging Time", value: "2 hours" },
        { key: "Body Thickness", value: "7.2cm" },
      ]),
      features: JSON.stringify([
        "AI智能路径规划", "3800Pa超强吸力", "超薄机身7.2cm",
        "APP远程控制", "自动回充", "语音提示",
        "防跌落保护", "边缘自动转向",
      ]),
      featuresEn: JSON.stringify([
        "AI Path Planning", "3800Pa Super Suction", "Ultra-Thin 7.2cm Body",
        "APP Remote Control", "Auto Recharge", "Voice Prompts",
        "Anti-Fall Protection", "Edge Auto-Steering",
      ]),
      scenarios: JSON.stringify(["家庭住宅", "办公楼宇", "商场酒店", "医院学校", "工厂车间", "别墅公寓"]),
      scenariosEn: JSON.stringify(["Residential Homes", "Office Buildings", "Shopping Malls & Hotels", "Hospitals & Schools", "Factories & Workshops", "Villas & Apartments"]),
      isRecommended: true,
      isHot: true,
      sort: 1,
    },
    {
      slug: "window-cleaner-lite-1000",
      name: "智能擦窗机 Lite 1000",
      nameEn: "Window Cleaner Lite 1000",
      description: "经济实惠的入门款擦窗机，小巧轻便，适合日常家庭使用",
      descriptionEn: "Affordable entry-level window cleaner, compact and lightweight for daily home use",
      content: `<h2>智能擦窗机 Lite 1000</h2><p>经济实惠的入门款，小巧轻便，简单易用。</p>`,
      type: "WINDOW_CLEANER",
      categoryId: cleanerCat.id,
      model: "LITE-1000",
      brand: "SmartClean",
      price: 1599,
      specs: JSON.stringify([
        { key: "产品型号", value: "LITE-1000" },
        { key: "额定功率", value: "65W" },
        { key: "电池容量", value: "3000mAh" },
        { key: "产品重量", value: "1.8kg" },
      ]),
      features: JSON.stringify(["智能路径规划", "2500Pa吸力", "超薄设计", "一键启动"]),
      scenarios: JSON.stringify(["家庭住宅", "公寓"]),
      isRecommended: false,
      isHot: true,
      sort: 2,
    },
    {
      slug: "window-cleaner-max-3000",
      name: "智能擦窗机 Max 3000",
      nameEn: "Window Cleaner Max 3000",
      description: "工业级大功率擦窗机，适合大型商业场所使用",
      descriptionEn: "Industrial-grade high-power window cleaner for large commercial spaces",
      content: `<h2>智能擦窗机 Max 3000</h2><p>工业级大功率，满足商业场所高强度清洁需求。</p>`,
      type: "WINDOW_CLEANER",
      categoryId: cleanerCat.id,
      model: "MAX-3000",
      brand: "SmartClean",
      price: 4999,
      specs: JSON.stringify([
        { key: "产品型号", value: "MAX-3000" },
        { key: "额定功率", value: "180W" },
        { key: "电池容量", value: "8000mAh" },
        { key: "产品重量", value: "3.8kg" },
      ]),
      features: JSON.stringify(["工业级功率", "超大面积覆盖", "远程监控", "多机联动"]),
      scenarios: JSON.stringify(["大型商场", "写字楼", "酒店", "工厂"]),
      isRecommended: true,
      isHot: false,
      sort: 3,
    },
    {
      slug: "lawn-mower-smart-cut-x1",
      name: "智能除草机 SmartCut X1",
      nameEn: "SmartCut X1 Lawn Mower",
      description: "全自动智能除草机器人，GPS导航，自动回充",
      descriptionEn: "Fully automatic intelligent lawn mower robot with GPS navigation and auto-recharge",
      content: `<h2>智能除草机 SmartCut X1</h2><p>旗舰除草机器人，GPS精准导航，自动规划最佳除草路径。</p>`,
      type: "LAWN_MOWER",
      categoryId: mowerCat.id,
      model: "SC-X1",
      brand: "SmartGreen",
      price: 3999,
      specs: JSON.stringify([
        { key: "产品型号", value: "SC-X1" },
        { key: "除草面积", value: "1000m²" },
        { key: "电池容量", value: "10000mAh" },
        { key: "切割宽度", value: "22cm" },
        { key: "产品重量", value: "12kg" },
      ]),
      features: JSON.stringify(["GPS智能导航", "自动回充", "雨量感应", "APP控制", "防盗报警"]),
      scenarios: JSON.stringify(["家庭花园", "别墅草坪", "公园绿地", "高尔夫球场"]),
      isRecommended: true,
      isHot: true,
      sort: 4,
    },
    {
      slug: "lawn-mower-green-keeper-g2",
      name: "除草机 GreenKeeper G2",
      nameEn: "GreenKeeper G2 Lawn Mower",
      description: "静音除草机器人，适合安静社区环境",
      descriptionEn: "Ultra-quiet lawn mower robot, perfect for quiet residential communities",
      content: `<h2>除草机 GreenKeeper G2</h2><p>超静音设计，不扰邻居，智能避障。</p>`,
      type: "LAWN_MOWER",
      categoryId: mowerCat.id,
      model: "GK-G2",
      brand: "SmartGreen",
      price: 2499,
      specs: JSON.stringify([
        { key: "产品型号", value: "GK-G2" },
        { key: "除草面积", value: "500m²" },
        { key: "噪音等级", value: "< 45dB" },
      ]),
      features: JSON.stringify(["超静音设计", "智能避障", "自动回充", "定时作业"]),
      scenarios: JSON.stringify(["居民小区", "学校", "医院"]),
      isRecommended: false,
      isHot: false,
      sort: 5,
    },
    {
      slug: "lawn-mower-pro-landscape-p3",
      name: "除草机 ProLandscape P3",
      nameEn: "ProLandscape P3 Lawn Mower",
      description: "专业级除草设备，适合大面积草坪和商业园林",
      descriptionEn: "Professional-grade lawn mower for large areas and commercial landscaping",
      content: `<h2>除草机 ProLandscape P3</h2><p>专业级设备，应对大面积草坪，全天候工作。</p>`,
      type: "LAWN_MOWER",
      categoryId: mowerCat.id,
      model: "PL-P3",
      brand: "SmartGreen",
      price: 7999,
      specs: JSON.stringify([
        { key: "产品型号", value: "PL-P3" },
        { key: "除草面积", value: "5000m²" },
        { key: "切割宽度", value: "35cm" },
      ]),
      features: JSON.stringify(["大面积覆盖", "全天候工作", "远程监控", "多地形适应"]),
      scenarios: JSON.stringify(["高尔夫球场", "大型公园", "运动场", "商业园林"]),
      isRecommended: true,
      isHot: false,
      sort: 6,
    },
  ]

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: product,
    })
  }

  console.log("✅ Products created")

  // ========== Download Files ==========
  const downloads = [
    {
      name: "智能擦窗机 Pro 2000 产品说明书",
      nameEn: "Window Cleaner Pro 2000 User Manual",
      description: "详细的产品使用说明和维护指南",
      descriptionEn: "Detailed product usage instructions and maintenance guide",
      fileUrl: "/uploads/manuals/pro-2000-manual.pdf",
      fileType: "PDF",
      fileSize: 2621440,
      categoryId: downloadCat.id,
      productId: (await prisma.product.findUnique({ where: { slug: "window-cleaner-pro-2000" } }))?.id,
      downloadCount: 1234,
      sort: 1,
    },
    {
      name: "除草机 SmartCut X1 使用指南",
      nameEn: "SmartCut X1 Lawn Mower User Guide",
      description: "SmartCut X1 完整使用指南",
      descriptionEn: "Complete user guide for SmartCut X1",
      fileUrl: "/uploads/manuals/smartcut-x1-guide.pdf",
      fileType: "PDF",
      fileSize: 3250586,
      categoryId: downloadCat.id,
      productId: (await prisma.product.findUnique({ where: { slug: "lawn-mower-smart-cut-x1" } }))?.id,
      downloadCount: 987,
      sort: 2,
    },
    {
      name: "产品选型手册 2024",
      nameEn: "Product Selection Guide 2024",
      description: "全系列产品对比和选型指南",
      descriptionEn: "Complete product comparison and selection guide",
      fileUrl: "/uploads/manuals/product-catalog-2024.docx",
      fileType: "DOCX",
      fileSize: 1887437,
      downloadCount: 567,
      sort: 3,
    },
    {
      name: "智能擦窗机驱动和软件包",
      nameEn: "Window Cleaner Driver & Software Package",
      description: "包含APP和固件更新",
      descriptionEn: "Includes app and firmware updates",
      fileUrl: "/uploads/software/cleaner-software-suite.zip",
      fileType: "ZIP",
      fileSize: 47185920,
      downloadCount: 2345,
      sort: 4,
    },
  ]

  for (const file of downloads) {
    await prisma.downloadFile.create({ data: file })
  }

  console.log("✅ Download files created")

  // ========== Banners ==========
  await prisma.banner.createMany({
    data: [
      {
        title: "智能擦窗机 Pro 2000 全新上市",
        titleEn: "Window Cleaner Pro 2000 Now Available",
        description: "AI智能清洁，让窗户永远明亮如新",
        descriptionEn: "AI-powered intelligent cleaning for crystal clear windows",
        imageUrl: "/uploads/banners/home-banner-1.jpg",
        linkUrl: "/products/window-cleaner-pro-2000",
        position: "HOME",
        sort: 1,
      },
      {
        title: "除草机 SmartCut X1",
        titleEn: "SmartCut X1 Lawn Mower",
        description: "智能除草，解放您的双手",
        descriptionEn: "Smart lawn mowing - free your hands",
        imageUrl: "/uploads/banners/home-banner-2.jpg",
        linkUrl: "/products/lawn-mower-smart-cut-x1",
        position: "HOME",
        sort: 2,
      },
      {
        title: "产品中心",
        titleEn: "Product Center",
        description: "探索全系列智能产品",
        descriptionEn: "Explore our full range of smart products",
        imageUrl: "/uploads/banners/products-banner.jpg",
        linkUrl: "/products",
        position: "PRODUCTS",
        sort: 3,
      },
    ],
  })

  console.log("✅ Banners created")

  // ========== News ==========
  // Resolve category IDs first
  const productNewsCatId = (await prisma.category.findFirst({ where: { slug: "product-news", type: "NEWS" } }))!.id
  const companyNewsCatId = (await prisma.category.findFirst({ where: { slug: "company-news", type: "NEWS" } }))!.id
  const industryNewsCatId = (await prisma.category.findFirst({ where: { slug: "industry-news", type: "NEWS" } }))!.id

  const newsItems = [
    {
      title: "智能擦窗机 Pro 2000 新品发布，开启智能清洁新时代",
      titleEn: "Window Cleaner Pro 2000 Launch - A New Era of Smart Cleaning",
      slug: "window-cleaner-pro-2000-launch",
      summary: "全新一代智能擦窗机 Pro 2000 正式发布，搭载AI路径规划技术，清洁效率大幅提升。",
      summaryEn: "The new generation Window Cleaner Pro 2000 is officially launched, featuring AI path planning technology for significantly improved cleaning efficiency.",
      content: `<h2>智能擦窗机 Pro 2000 新品发布</h2><p>我们很高兴地宣布，全新一代智能擦窗机 Pro 2000 正式发布。该产品搭载了先进的AI路径规划技术，能够智能识别窗户边缘和障碍物，实现高效全面的清洁覆盖。Pro 2000 的清洁效率相比上一代产品提升了50%，电池续航时间延长至2小时，可以持续清洁更大面积。</p>`,
      categoryId: productNewsCatId,
      status: "PUBLISHED",
      isTop: true,
      publishedAt: new Date("2024-01-15"),
    },
    {
      title: "公司荣获「国家高新技术企业」认定",
      titleEn: "Company Recognized as National High-Tech Enterprise",
      slug: "national-high-tech-certification",
      summary: "经科技部认定，我公司获得国家高新技术企业称号。",
      summaryEn: "Our company has been officially recognized as a National High-Tech Enterprise by the Ministry of Science and Technology.",
      content: `<h2>荣获国家高新技术企业认定</h2><p>经国家科技部审核批准，我公司正式获得国家高新技术企业认定。这是对公司多年来坚持技术创新、持续研发投入的充分肯定。</p>`,
      categoryId: companyNewsCatId,
      status: "PUBLISHED",
      isTop: true,
      publishedAt: new Date("2024-01-10"),
    },
    {
      title: "除草机 SmartCut X1 获得 CE 认证，正式出口欧洲市场",
      titleEn: "SmartCut X1 Receives CE Certification for European Market Entry",
      slug: "smartcut-x1-ce-certification",
      summary: "SmartCut X1 通过欧盟CE认证，产品质量获国际认可。",
      summaryEn: "SmartCut X1 has passed EU CE certification, gaining international recognition for product quality.",
      content: `<h2>SmartCut X1 获CE认证</h2><p>经过严格的测试和审核，我们的除草机 SmartCut X1 成功通过了欧盟CE认证。这标志着该产品完全符合欧盟的安全、健康和环保要求，可以正式进入欧洲市场销售。</p>`,
      categoryId: productNewsCatId,
      status: "PUBLISHED",
      isTop: false,
      publishedAt: new Date("2024-01-05"),
    },
    {
      title: "2024年产品路线图发布",
      titleEn: "2024 Product Roadmap Released",
      slug: "2024-product-roadmap",
      summary: "公司发布2024年度产品规划，多款新品即将问世。",
      summaryEn: "The company has released its 2024 product roadmap with multiple new products on the horizon.",
      content: `<h2>2024产品路线图</h2><p>公司正式发布2024年度产品路线图，计划在今年推出多款创新产品，包括新一代AI擦窗机器人、智能园艺管理系统等。</p>`,
      categoryId: companyNewsCatId,
      status: "PUBLISHED",
      isTop: false,
      publishedAt: new Date("2023-12-28"),
    },
    {
      title: "智能家居行业发展趋势分析",
      titleEn: "Smart Home Industry Trends Analysis",
      slug: "smart-home-industry-trends-2024",
      summary: "深度分析2024年智能家居行业发展趋势。",
      summaryEn: "In-depth analysis of 2024 smart home industry development trends.",
      content: `<h2>智能家居行业趋势</h2><p>随着AI技术的发展和5G网络的普及，智能家居行业正迎来新一轮的快速发展期。预计2024年全球智能家居市场规模将突破2000亿美元。</p>`,
      categoryId: industryNewsCatId,
      status: "PUBLISHED",
      isTop: false,
      publishedAt: new Date("2024-01-01"),
    },
    {
      title: "冬季产品使用和保养注意事项",
      titleEn: "Winter Product Usage and Maintenance Tips",
      slug: "winter-product-maintenance-tips",
      summary: "冬季来临，了解智能产品的正确使用和保养方法。",
      summaryEn: "As winter approaches, learn the proper usage and maintenance methods for smart products.",
      content: `<h2>冬季保养指南</h2><p>随着冬季气温降低，智能擦窗机和除草机产品需要特别注意使用环境和保养方法。以下是一些实用的冬季保养建议。</p>`,
      categoryId: productNewsCatId,
      status: "PUBLISHED",
      isTop: false,
      publishedAt: new Date("2023-12-20"),
    },
  ]

  for (const news of newsItems) {
    await prisma.news.upsert({
      where: { slug: news.slug },
      update: {},
      create: news,
    })
  }

  console.log("✅ News created")

  // ========== Contact Info ==========
  await prisma.contact.upsert({
    where: { id: "default-contact" },
    update: {},
    create: {
      id: "default-contact",
      companyName: "智能产品科技有限公司",
      address: "中国广东省深圳市南山区科技园路100号",
      phone: "400-888-8888",
      email: "info@smartproducts.com",
      workingHours: "周一至周五 9:00-18:00",
    },
  })

  console.log("✅ Contact info created")

  // ========== Messages (sample) ==========
  await prisma.message.createMany({
    data: [
      {
        name: "张先生",
        email: "zhang@example.com",
        phone: "138****8888",
        company: "XX科技有限公司",
        content: "请问除草机 SmartCut X1 适合多大的草坪？我们家有个约300平米的院子。",
      },
      {
        name: "李女士",
        email: "li@example.com",
        content: "擦窗机可以清洁弧形玻璃吗？我家阳台是弧形玻璃。",
      },
      {
        name: "王先生",
        email: "wang@example.com",
        phone: "139****9999",
        content: "产品保修期是多久？售后服务如何？",
      },
      {
        name: "赵女士",
        email: "zhao@example.com",
        company: "ABC贸易公司",
        content: "想了解代理合作政策，我们在东南亚有渠道。",
        isRead: true,
        isReplied: true,
      },
    ],
  })

  console.log("✅ Sample messages created")

  // ========== Site Settings ==========
  const settings = [
    { key: "site_name", value: "智能产品官网", description: "网站名称" },
    { key: "site_description", value: "专注智能擦窗机和除草机研发与销售", description: "网站描述" },
    { key: "site_keywords", value: "智能擦窗机,除草机,智能家居,清洁机器人", description: "SEO关键词" },
    { key: "site_logo", value: "/uploads/site/logo.png", description: "网站Logo" },
    { key: "site_favicon", value: "/favicon.ico", description: "网站图标" },
    { key: "site_icp", value: "", description: "备案号" },
    { key: "upload_max_size", value: "10485760", description: "最大上传大小(字节)" },
    { key: "upload_allowed_types", value: "jpg,jpeg,png,webp,gif,svg,pdf,docx,xlsx,zip,mp4", description: "允许上传的文件类型" },
  ]

  for (const setting of settings) {
    await prisma.siteSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    })
  }

  console.log("✅ Site settings created")

  // ========== Operation Log ==========
  await prisma.operationLog.create({
    data: {
      adminId: admin.id,
      action: "SEED",
      target: "System",
      detail: "数据库初始化完成",
      ip: "127.0.0.1",
    },
  })

  console.log("✅ Operation log created")
  console.log("\n🎉 Database seeding completed!")
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
  console.log("📌 Login credentials:")
  console.log("   Admin: admin / admin123")
  console.log("   Editor: editor / admin123")
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
