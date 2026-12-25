import { PrismaClient, BranchSlug, ContentStatus, AuditAction, MessageStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Bharat Defence database (public demonstration data)...');

  // 1. Permissions
  const permissionDefs = [
    { key: 'dashboard:view', module: 'dashboard', description: 'View administrative dashboard analytics' },
    { key: 'users:manage', module: 'users', description: 'Create, update, deactivate users' },
    { key: 'roles:manage', module: 'roles', description: 'Manage RBAC roles and permissions' },
    { key: 'branches:manage', module: 'branches', description: 'Manage all three service branches' },
    { key: 'army:manage', module: 'army', description: 'Manage Indian Army content records' },
    { key: 'navy:manage', module: 'navy', description: 'Manage Indian Navy content records' },
    { key: 'airforce:manage', module: 'airforce', description: 'Manage Indian Air Force content records' },
    { key: 'equipment:create', module: 'equipment', description: 'Create equipment catalogue entries' },
    { key: 'equipment:edit', module: 'equipment', description: 'Edit equipment catalogue entries' },
    { key: 'equipment:delete', module: 'equipment', description: 'Delete equipment catalogue entries' },
    { key: 'equipment:publish', module: 'equipment', description: 'Publish or unpublish catalogue entries' },
    { key: 'announcements:manage', module: 'announcements', description: 'Manage public announcements' },
    { key: 'gallery:manage', module: 'gallery', description: 'Manage defence gallery assets' },
    { key: 'personnel:manage', module: 'personnel', description: 'Manage personnel categories and ranks' },
    { key: 'messages:manage', module: 'messages', description: 'View and resolve contact messages' },
    { key: 'audit:view', module: 'audit', description: 'View immutable audit logs' },
    { key: 'settings:manage', module: 'settings', description: 'Update system configuration settings' },
    { key: 'public:read', module: 'public', description: 'Read public informational portal pages' },
  ];

  const permissions = new Map<string, string>();
  for (const perm of permissionDefs) {
    const record = await prisma.permission.upsert({
      where: { key: perm.key },
      update: { description: perm.description, module: perm.module },
      create: perm,
    });
    permissions.set(perm.key, record.id);
  }

  // 2. Roles
  const roleDefs = [
    {
      name: 'Super Admin',
      slug: 'SUPER_ADMIN',
      description: 'Full administrative control across all branches, users, roles, audit logs, and settings.',
      isSystem: true,
      perms: permissionDefs.map((p) => p.key),
    },
    {
      name: 'Administrator',
      slug: 'ADMINISTRATOR',
      description: 'Manage assigned branch content, equipment catalogues, announcements, and galleries.',
      isSystem: true,
      perms: [
        'dashboard:view',
        'army:manage',
        'navy:manage',
        'airforce:manage',
        'equipment:create',
        'equipment:edit',
        'equipment:delete',
        'equipment:publish',
        'announcements:manage',
        'gallery:manage',
        'personnel:manage',
        'messages:manage',
        'public:read',
      ],
    },
    {
      name: 'Content Manager',
      slug: 'CONTENT_MANAGER',
      description: 'Create and edit informational entries and submit content for administrative approval.',
      isSystem: true,
      perms: [
        'dashboard:view',
        'equipment:create',
        'equipment:edit',
        'announcements:manage',
        'gallery:manage',
        'public:read',
      ],
    },
    {
      name: 'Public Visitor',
      slug: 'PUBLIC_VISITOR',
      description: 'Standard public visitor role with read-only access to public pages and galleries.',
      isSystem: true,
      perms: ['public:read'],
    },
  ];

  const roles = new Map<string, string>();
  for (const r of roleDefs) {
    const role = await prisma.role.upsert({
      where: { slug: r.slug },
      update: { name: r.name, description: r.description },
      create: { name: r.name, slug: r.slug, description: r.description, isSystem: r.isSystem },
    });
    roles.set(r.slug, role.id);

    for (const pk of r.perms) {
      const permId = permissions.get(pk);
      if (permId) {
        await prisma.rolePermission.upsert({
          where: { roleId_permissionId: { roleId: role.id, permissionId: permId } },
          update: {},
          create: { roleId: role.id, permissionId: permId },
        });
      }
    }
  }

  // 3. Branches
  const army = await prisma.branch.upsert({
    where: { slug: 'army' },
    update: {},
    create: {
      name: 'Indian Army',
      shortName: 'Army',
      slug: 'army',
      code: BranchSlug.ARMY,
      motto: 'Seva Paramo Dharma',
      mottoEnglish: 'Service Before Self',
      headquarters: 'Integrated HQ of MoD (Army), New Delhi',
      foundedDate: '1 April 1895 (Reconstituted 1950)',
      description:
        'The land-based branch and largest component of the Indian Armed Forces, dedicated to national sovereignty, territorial integrity, and humanitarian assistance.',
      overview:
        'The Indian Army safeguards India’s diverse land frontiers—spanning high-altitude glacial ridges, arid deserts, dense forests, and riverine plains. Beyond deterrence and territorial defence, the Army plays a pivotal role in disaster relief, civil aid, and United Nations peacekeeping missions worldwide.',
      heritageText:
        'With roots tracing back over two centuries and modern reconstitution as the army of a sovereign republic on 15 January 1950, the Indian Army upholds a proud tradition of regimental honour, gallantry, and selfless service. Every year, Army Day is commemorated on 15 January to honour Field Marshal K. M. Cariappa assuming command as the first Indian Commander-in-Chief.',
      orgSummary:
        'Organized conceptually into six operational commands and one training command (public institutional structure), supported by combat arms, combat support arms, and logistics services. This demonstration portal presents only high-level publicly available structural information.',
      themePrimary: '#3A4A2F',
      themeAccent: '#C8A45D',
      heroImageUrl: '/images/branch-army.jpg',
      emblemIcon: 'Shield',
      personnelEst: '~1.23 Million (Public Estimate)',
      commandsCount: 7,
      basesSummary: '7 Major Commands (6 Operational, 1 Training — Public Overview)',
      sortOrder: 1,
    },
  });

  const navy = await prisma.branch.upsert({
    where: { slug: 'navy' },
    update: {},
    create: {
      name: 'Indian Navy',
      shortName: 'Navy',
      slug: 'navy',
      code: BranchSlug.NAVY,
      motto: 'Sham No Varunah',
      mottoEnglish: 'May the Lord of the Oceans Be Auspicious Unto Us',
      headquarters: 'Integrated HQ of MoD (Navy), New Delhi',
      foundedDate: '26 January 1950',
      description:
        'The maritime branch protecting India’s vast coastline, Exclusive Economic Zone, sea lanes of communication, and fostering regional maritime security.',
      overview:
        'The Indian Navy is a balanced, multi-dimensional blue-water maritime force operating across surface, sub-surface, and naval aviation domains. It safeguards maritime trade routes in the Indian Ocean Region, supports coastal security, conducts hydrographic surveys, and leads Humanitarian Assistance and Disaster Relief (HADR) operations.',
      heritageText:
        'Inspired by India’s centuries-old seafaring legacy and the maritime traditions of Chhatrapati Shivaji Maharaj, the modern Indian Navy was inaugurated on 26 January 1950. Navy Day is observed annually on 4 December celebrating professional excellence and maritime resilience.',
      orgSummary:
        'Structured around three publicly documented regional commands: Western Naval Command (Mumbai), Eastern Naval Command (Visakhapatnam), and Southern Naval Command (Kochi — Training Command), supplemented by the Andaman & Nicobar tri-service command.',
      themePrimary: '#0E2F56',
      themeAccent: '#B8C7D9',
      heroImageUrl: '/images/branch-navy.jpg',
      emblemIcon: 'Anchor',
      personnelEst: '~67,000+ (Public Estimate)',
      commandsCount: 3,
      basesSummary: '3 Naval Commands & Major Dockyards (Public Overview)',
      sortOrder: 2,
    },
  });

  const airForce = await prisma.branch.upsert({
    where: { slug: 'air-force' },
    update: {},
    create: {
      name: 'Indian Air Force',
      shortName: 'Air Force',
      slug: 'air-force',
      code: BranchSlug.AIR_FORCE,
      motto: 'Nabhah Sprsham Diptam',
      mottoEnglish: 'Touch the Sky with Glory',
      headquarters: 'Vayu Bhawan, New Delhi',
      foundedDate: '8 October 1932',
      description:
        'The aerial warfare and aerospace branch securing Indian airspace, delivering rapid strategic airlift, and executing high-altitude relief missions.',
      overview:
        'The Indian Air Force (IAF) maintains sovereign vigilance over India’s airspace while providing rapid mobility, heavy airlift, search-and-rescue, and disaster response across the subcontinent and beyond. Its fleet integrates multi-role fighters, strategic transports, rotary-wing assets, and training aircraft.',
      heritageText:
        'Established on 8 October 1932, the Indian Air Force adopted its motto "Nabhah Sprsham Diptam" from the eleventh chapter of the Bhagavad Gita. Air Force Day is celebrated annually on 8 October with ceremonial flypasts honouring aviation pioneers and air warriors.',
      orgSummary:
        'Organized publicly into five operational air commands (Western, Eastern, Central, South Western, Southern) and two functional commands (Training Command in Bengaluru and Maintenance Command in Nagpur).',
      themePrimary: '#1D4E89',
      themeAccent: '#5C9CE6',
      heroImageUrl: '/images/branch-airforce.jpg',
      emblemIcon: 'Plane',
      personnelEst: '~135,000+ (Public Estimate)',
      commandsCount: 7,
      basesSummary: '5 Operational & 2 Functional Commands (Public Overview)',
      sortOrder: 3,
    },
  });

  // 4. Demo Users (hashed with bcryptjs)
  const superAdminHash = await bcrypt.hash('Admin@12345', 10);
  const branchAdminHash = await bcrypt.hash('Branch@12345', 10);
  const editorHash = await bcrypt.hash('Editor@12345', 10);
  const visitorHash = await bcrypt.hash('Visitor@12345', 10);

  const superAdmin = await prisma.user.upsert({
    where: { email: 'superadmin@bharatdefence.demo' },
    update: { passwordHash: superAdminHash, isActive: true },
    create: {
      email: 'superadmin@bharatdefence.demo',
      passwordHash: superAdminHash,
      fullName: 'Vikramaditya Rao (Demo)',
      serviceTag: 'BD-ADM-0001',
      isActive: true,
    },
  });

  const armyAdmin = await prisma.user.upsert({
    where: { email: 'army.admin@bharatdefence.demo' },
    update: { passwordHash: branchAdminHash, isActive: true },
    create: {
      email: 'army.admin@bharatdefence.demo',
      passwordHash: branchAdminHash,
      fullName: 'Col. Rajeshwar Deshmukh (Demo)',
      serviceTag: 'BD-ARM-0102',
      isActive: true,
    },
  });

  const navyAdmin = await prisma.user.upsert({
    where: { email: 'navy.admin@bharatdefence.demo' },
    update: { passwordHash: branchAdminHash, isActive: true },
    create: {
      email: 'navy.admin@bharatdefence.demo',
      passwordHash: branchAdminHash,
      fullName: 'Capt. Ananya Menon (Demo)',
      serviceTag: 'BD-NAV-0204',
      isActive: true,
    },
  });

  const iafEditor = await prisma.user.upsert({
    where: { email: 'iaf.editor@bharatdefence.demo' },
    update: { passwordHash: editorHash, isActive: true },
    create: {
      email: 'iaf.editor@bharatdefence.demo',
      passwordHash: editorHash,
      fullName: 'Wg. Cdr. Siddharth Nair (Demo)',
      serviceTag: 'BD-IAF-0308',
      isActive: true,
    },
  });

  const visitor = await prisma.user.upsert({
    where: { email: 'visitor@bharatdefence.demo' },
    update: { passwordHash: visitorHash, isActive: true },
    create: {
      email: 'visitor@bharatdefence.demo',
      passwordHash: visitorHash,
      fullName: 'Aarav Sharma (Public Demo)',
      serviceTag: 'BD-PUB-0901',
      isActive: true,
    },
  });

  const userRoleMappings = [
    { userId: superAdmin.id, roleId: roles.get('SUPER_ADMIN')!, branchId: null },
    { userId: armyAdmin.id, roleId: roles.get('ADMINISTRATOR')!, branchId: army.id },
    { userId: navyAdmin.id, roleId: roles.get('ADMINISTRATOR')!, branchId: navy.id },
    { userId: iafEditor.id, roleId: roles.get('CONTENT_MANAGER')!, branchId: airForce.id },
    { userId: visitor.id, roleId: roles.get('PUBLIC_VISITOR')!, branchId: null },
  ];

  for (const m of userRoleMappings) {
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: m.userId, roleId: m.roleId } },
      update: { branchId: m.branchId },
      create: m,
    });
  }

  // 5. Branch Categories (Overview / Heritage / Organization)
  const branchCategoryDefs = [
    {
      branchId: army.id,
      slug: 'army-combat-arms',
      name: 'Combat Arms',
      sectionType: 'ORGANIZATION',
      summary: 'Infantry, Armoured Corps, and Mechanised Infantry pillars.',
      details: 'Publicly documented frontline land formations organized for deterrence and territorial defence.',
      sortOrder: 1,
    },
    {
      branchId: army.id,
      slug: 'army-support-arms',
      name: 'Combat Support Arms',
      sectionType: 'ORGANIZATION',
      summary: 'Regiment of Artillery, Corps of Engineers, Signals, and Air Defence.',
      details: 'Provides fire support, mobility engineering, resilient communications, and airspace protection.',
      sortOrder: 2,
    },
    {
      branchId: army.id,
      slug: 'army-logistics-services',
      name: 'Services & Logistics',
      sectionType: 'ORGANIZATION',
      summary: 'Army Service Corps, Ordnance, Medical, and Electronics & Mechanical Engineers.',
      details: 'Sustains personnel welfare, medical readiness, and equipment maintenance across all terrains.',
      sortOrder: 3,
    },
    {
      branchId: navy.id,
      slug: 'navy-western-command',
      name: 'Western Naval Command',
      sectionType: 'ORGANIZATION',
      summary: 'Headquartered at Mumbai, overlooking the Arabian Sea.',
      details: 'Publicly designated maritime command focused on western seaboard protection and sea-lane security.',
      sortOrder: 1,
    },
    {
      branchId: navy.id,
      slug: 'navy-eastern-command',
      name: 'Eastern Naval Command',
      sectionType: 'ORGANIZATION',
      summary: 'Headquartered at Visakhapatnam, covering the Bay of Bengal.',
      details: 'Supports maritime cooperation, disaster relief, and eastern coastal presence.',
      sortOrder: 2,
    },
    {
      branchId: navy.id,
      slug: 'navy-southern-command',
      name: 'Southern Naval Command',
      sectionType: 'ORGANIZATION',
      summary: 'Headquartered at Kochi, serving as the Training Command.',
      details: 'Leads professional naval education, technical specialization, and officer training.',
      sortOrder: 3,
    },
    {
      branchId: airForce.id,
      slug: 'iaf-operational-commands',
      name: 'Operational Air Commands',
      sectionType: 'ORGANIZATION',
      summary: 'Five geographic air commands across India.',
      details: 'Publicly documented air commands coordinating regional airspace vigilance and rapid humanitarian airlift.',
      sortOrder: 1,
    },
    {
      branchId: airForce.id,
      slug: 'iaf-functional-commands',
      name: 'Functional Commands',
      sectionType: 'ORGANIZATION',
      summary: 'Training Command (Bengaluru) and Maintenance Command (Nagpur).',
      details: 'Responsible for aviator training pipelines, aircraft engineering, and lifecycle sustainment.',
      sortOrder: 2,
    },
  ];

  for (const bc of branchCategoryDefs) {
    await prisma.branchCategory.upsert({
      where: { branchId_slug: { branchId: bc.branchId, slug: bc.slug } },
      update: { name: bc.name, summary: bc.summary, details: bc.details },
      create: bc,
    });
  }

  // 6. Personnel Categories & Ranks
  const upsertPersonnelAndRanks = async (
    branchId: string,
    categories: Array<{
      name: string;
      slug: string;
      description: string;
      entryPaths: string;
      roleSummary: string;
      approxShare: number;
      sortOrder: number;
      ranks: Array<{
        title: string;
        abbreviation: string;
        rankLevel: number;
        insigniaDescription: string;
        equivalentNote?: string;
        isCommissioned: boolean;
      }>;
    }>,
  ) => {
    for (const cat of categories) {
      const pc = await prisma.personnelCategory.upsert({
        where: { branchId_slug: { branchId, slug: cat.slug } },
        update: {
          name: cat.name,
          description: cat.description,
          entryPaths: cat.entryPaths,
          roleSummary: cat.roleSummary,
          approxShare: cat.approxShare,
        },
        create: {
          branchId,
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          entryPaths: cat.entryPaths,
          roleSummary: cat.roleSummary,
          approxShare: cat.approxShare,
          sortOrder: cat.sortOrder,
        },
      });

      for (const r of cat.ranks) {
        await prisma.rank.upsert({
          where: { branchId_title: { branchId, title: r.title } },
          update: {
            abbreviation: r.abbreviation,
            rankLevel: r.rankLevel,
            insigniaDescription: r.insigniaDescription,
            equivalentNote: r.equivalentNote,
            isCommissioned: r.isCommissioned,
            personnelCategoryId: pc.id,
          },
          create: {
            branchId,
            personnelCategoryId: pc.id,
            title: r.title,
            abbreviation: r.abbreviation,
            rankLevel: r.rankLevel,
            insigniaDescription: r.insigniaDescription,
            equivalentNote: r.equivalentNote,
            isCommissioned: r.isCommissioned,
          },
        });
      }
    }
  };

  await upsertPersonnelAndRanks(army.id, [
    {
      name: 'Commissioned Officers',
      slug: 'officers',
      description: 'Commissioned leaders appointed by the President of India commanding units, formations, and staff establishments.',
      entryPaths: 'NDA, IMA, OTA, Technical Graduate Course (TGC), NCC Special Entry',
      roleSummary: 'Strategic planning, command leadership, administration, and institutional governance.',
      approxShare: 4,
      sortOrder: 1,
      ranks: [
        { title: 'Field Marshal', abbreviation: 'FM', rankLevel: 1, insigniaDescription: 'National Emblem over crossed baton and sabre in lotus wreath (Honorary Five-Star).', equivalentNote: 'Admiral of the Fleet / Marshal of the Air Force', isCommissioned: true },
        { title: 'General', abbreviation: 'Gen', rankLevel: 2, insigniaDescription: 'National Emblem over a five-pointed star and crossed baton and sabre.', equivalentNote: 'Admiral / Air Chief Marshal', isCommissioned: true },
        { title: 'Lieutenant General', abbreviation: 'Lt Gen', rankLevel: 3, insigniaDescription: 'National Emblem over crossed baton and sabre.', equivalentNote: 'Vice Admiral / Air Marshal', isCommissioned: true },
        { title: 'Major General', abbreviation: 'Maj Gen', rankLevel: 4, insigniaDescription: 'Five-pointed star over crossed baton and sabre.', equivalentNote: 'Rear Admiral / Air Vice Marshal', isCommissioned: true },
        { title: 'Brigadier', abbreviation: 'Brig', rankLevel: 5, insigniaDescription: 'National Emblem over three five-pointed stars in triangular formation.', equivalentNote: 'Commodore / Air Commodore', isCommissioned: true },
        { title: 'Colonel', abbreviation: 'Col', rankLevel: 6, insigniaDescription: 'National Emblem over two five-pointed stars.', equivalentNote: 'Captain (IN) / Group Captain', isCommissioned: true },
        { title: 'Lieutenant Colonel', abbreviation: 'Lt Col', rankLevel: 7, insigniaDescription: 'National Emblem over one five-pointed star.', equivalentNote: 'Commander / Wing Commander', isCommissioned: true },
        { title: 'Major', abbreviation: 'Maj', rankLevel: 8, insigniaDescription: 'National Emblem on shoulder strap.', equivalentNote: 'Lieutenant Commander / Squadron Leader', isCommissioned: true },
        { title: 'Captain', abbreviation: 'Capt', rankLevel: 9, insigniaDescription: 'Three five-pointed stars.', equivalentNote: 'Lieutenant (IN) / Flight Lieutenant', isCommissioned: true },
        { title: 'Lieutenant', abbreviation: 'Lt', rankLevel: 10, insigniaDescription: 'Two five-pointed stars.', equivalentNote: 'Sub Lieutenant / Flying Officer', isCommissioned: true },
      ],
    },
    {
      name: 'Junior Commissioned Officers (JCOs)',
      slug: 'jcos',
      description: 'Vital bridge between Commissioned Officers and Other Ranks, bringing decades of regimental experience and mentorship.',
      entryPaths: 'Promotion from Non-Commissioned ranks & specialized direct entries (Religious Teacher / Survey).',
      roleSummary: 'Platoon leadership, discipline, training mentorship, and unit administration.',
      approxShare: 8,
      sortOrder: 2,
      ranks: [
        { title: 'Subedar Major', abbreviation: 'Sub Maj', rankLevel: 11, insigniaDescription: 'Golden National Emblem with red-gold shoulder stripe.', equivalentNote: 'Master Chief Petty Officer I / Master Warrant Officer', isCommissioned: false },
        { title: 'Subedar', abbreviation: 'Sub', rankLevel: 12, insigniaDescription: 'Two golden stars with red-gold shoulder stripe.', equivalentNote: 'Master Chief Petty Officer II / Warrant Officer', isCommissioned: false },
        { title: 'Naib Subedar', abbreviation: 'Nb Sub', rankLevel: 13, insigniaDescription: 'One golden star with red-gold shoulder stripe.', equivalentNote: 'Chief Petty Officer / Junior Warrant Officer', isCommissioned: false },
      ],
    },
    {
      name: 'Other Ranks (NCOs & Enlisted)',
      slug: 'other-ranks',
      description: 'The backbone of the Indian Army executing core land, engineering, technical, logistics, and support duties.',
      entryPaths: 'Recruitment rallies, Agnipath scheme, technical trade entries.',
      roleSummary: 'Field craft, equipment maintenance, logistics support, and section-level coordination.',
      approxShare: 88,
      sortOrder: 3,
      ranks: [
        { title: 'Havildar', abbreviation: 'Hav', rankLevel: 14, insigniaDescription: 'Three chevrons on sleeve.', isCommissioned: false },
        { title: 'Naik', abbreviation: 'Nk', rankLevel: 15, insigniaDescription: 'Two chevrons on sleeve.', isCommissioned: false },
        { title: 'Lance Naik', abbreviation: 'L/Nk', rankLevel: 16, insigniaDescription: 'One chevron on sleeve.', isCommissioned: false },
        { title: 'Sepoy', abbreviation: 'Sep', rankLevel: 17, insigniaDescription: 'Plain shoulder patch (regimental title).', isCommissioned: false },
      ],
    },
  ]);

  await upsertPersonnelAndRanks(navy.id, [
    {
      name: 'Commissioned Officers',
      slug: 'navy-officers',
      description: 'Officers leading ships, submarines, naval air squadrons, engineering divisions, and shore establishments.',
      entryPaths: 'NDA, Indian Naval Academy (INA), CDS, University/Short Service Entries.',
      roleSummary: 'Maritime command, navigation, marine engineering, aviation, and logistics planning.',
      approxShare: 15,
      sortOrder: 1,
      ranks: [
        { title: 'Admiral of the Fleet', abbreviation: 'AotF', rankLevel: 1, insigniaDescription: 'Ceremonial five-star naval sleeve lace (Honorary).', equivalentNote: 'Field Marshal / Marshal of the Air Force', isCommissioned: true },
        { title: 'Admiral', abbreviation: 'Adm', rankLevel: 2, insigniaDescription: 'One broad gold band and three medium stripes with executive curl.', equivalentNote: 'General / Air Chief Marshal', isCommissioned: true },
        { title: 'Vice Admiral', abbreviation: 'VAdm', rankLevel: 3, insigniaDescription: 'One broad band and two medium gold stripes.', equivalentNote: 'Lieutenant General / Air Marshal', isCommissioned: true },
        { title: 'Rear Admiral', abbreviation: 'RAdm', rankLevel: 4, insigniaDescription: 'One broad band and one medium gold stripe.', equivalentNote: 'Major General / Air Vice Marshal', isCommissioned: true },
        { title: 'Commodore', abbreviation: 'Cmde', rankLevel: 5, insigniaDescription: 'One broad gold stripe with executive curl.', equivalentNote: 'Brigadier / Air Commodore', isCommissioned: true },
        { title: 'Captain', abbreviation: 'Capt', rankLevel: 6, insigniaDescription: 'Four medium gold stripes.', equivalentNote: 'Colonel / Group Captain', isCommissioned: true },
        { title: 'Commander', abbreviation: 'Cdr', rankLevel: 7, insigniaDescription: 'Three medium gold stripes.', equivalentNote: 'Lieutenant Colonel / Wing Commander', isCommissioned: true },
        { title: 'Lieutenant Commander', abbreviation: 'Lt Cdr', rankLevel: 8, insigniaDescription: 'Two medium gold stripes with a narrow stripe between.', equivalentNote: 'Major / Squadron Leader', isCommissioned: true },
        { title: 'Lieutenant', abbreviation: 'Lt', rankLevel: 9, insigniaDescription: 'Two medium gold stripes.', equivalentNote: 'Captain / Flight Lieutenant', isCommissioned: true },
        { title: 'Sub Lieutenant', abbreviation: 'SLt', rankLevel: 10, insigniaDescription: 'One medium gold stripe with executive curl.', equivalentNote: 'Lieutenant / Flying Officer', isCommissioned: true },
      ],
    },
    {
      name: 'Master Chief & Petty Officers',
      slug: 'navy-senior-sailors',
      description: 'Senior technical and seamanship leaders guiding shipboard teams and dockyard maintenance.',
      entryPaths: 'Advancement from sailor cadres after specialized technical qualification.',
      roleSummary: 'Technical supervision, watchkeeping leadership, and mentorship.',
      approxShare: 25,
      sortOrder: 2,
      ranks: [
        { title: 'Master Chief Petty Officer I', abbreviation: 'MCPO I', rankLevel: 11, insigniaDescription: 'National Emblem over crossed anchors with laurel.', isCommissioned: false },
        { title: 'Master Chief Petty Officer II', abbreviation: 'MCPO II', rankLevel: 12, insigniaDescription: 'National Emblem over crossed anchors.', isCommissioned: false },
        { title: 'Chief Petty Officer', abbreviation: 'CPO', rankLevel: 13, insigniaDescription: 'Crossed anchors under National Emblem sleeve badge.', isCommissioned: false },
        { title: 'Petty Officer', abbreviation: 'PO', rankLevel: 14, insigniaDescription: 'Crossed fouled anchors badge.', isCommissioned: false },
      ],
    },
    {
      name: 'Sailors (Junior Enlisted)',
      slug: 'navy-sailors',
      description: 'Trained maritime professionals operating propulsion, navigation support, communication, and medical systems.',
      entryPaths: 'Agniveer (SSR/MR) and technical naval recruitment entries.',
      roleSummary: 'Daily shipboard operations, safety drills, and technical watch duties.',
      approxShare: 60,
      sortOrder: 3,
      ranks: [
        { title: 'Leading Seaman', abbreviation: 'LS', rankLevel: 15, insigniaDescription: 'Single fouled anchor sleeve badge.', isCommissioned: false },
        { title: 'Seaman I', abbreviation: 'Sea I', rankLevel: 16, insigniaDescription: 'Junior rating branch badge.', isCommissioned: false },
      ],
    },
  ]);

  await upsertPersonnelAndRanks(airForce.id, [
    {
      name: 'Commissioned Officers',
      slug: 'iaf-officers',
      description: 'Aviators, aeronautical engineers, and ground duty officers commanding squadrons, stations, and wings.',
      entryPaths: 'NDA, AFCAT, CDS, NCC Special Entry.',
      roleSummary: 'Flying operations, aerospace engineering, air traffic management, and administration.',
      approxShare: 10,
      sortOrder: 1,
      ranks: [
        { title: 'Marshal of the Air Force', abbreviation: 'MIAF', rankLevel: 1, insigniaDescription: 'Five sky-blue bands with broad band (Honorary Five-Star).', equivalentNote: 'Field Marshal / Admiral of the Fleet', isCommissioned: true },
        { title: 'Air Chief Marshal', abbreviation: 'ACM', rankLevel: 2, insigniaDescription: 'One broad and three medium sky-blue bands.', equivalentNote: 'General / Admiral', isCommissioned: true },
        { title: 'Air Marshal', abbreviation: 'AM', rankLevel: 3, insigniaDescription: 'One broad and two medium sky-blue bands.', equivalentNote: 'Lieutenant General / Vice Admiral', isCommissioned: true },
        { title: 'Air Vice Marshal', abbreviation: 'AVM', rankLevel: 4, insigniaDescription: 'One broad and one medium sky-blue band.', equivalentNote: 'Major General / Rear Admiral', isCommissioned: true },
        { title: 'Air Commodore', abbreviation: 'Air Cmde', rankLevel: 5, insigniaDescription: 'One broad sky-blue band.', equivalentNote: 'Brigadier / Commodore', isCommissioned: true },
        { title: 'Group Captain', abbreviation: 'Gp Capt', rankLevel: 6, insigniaDescription: 'Four medium sky-blue bands.', equivalentNote: 'Colonel / Captain (IN)', isCommissioned: true },
        { title: 'Wing Commander', abbreviation: 'Wg Cdr', rankLevel: 7, insigniaDescription: 'Three medium sky-blue bands.', equivalentNote: 'Lieutenant Colonel / Commander', isCommissioned: true },
        { title: 'Squadron Leader', abbreviation: 'Sqn Ldr', rankLevel: 8, insigniaDescription: 'Two medium bands with narrow central band.', equivalentNote: 'Major / Lieutenant Commander', isCommissioned: true },
        { title: 'Flight Lieutenant', abbreviation: 'Flt Lt', rankLevel: 9, insigniaDescription: 'Two medium sky-blue bands.', equivalentNote: 'Captain / Lieutenant (IN)', isCommissioned: true },
        { title: 'Flying Officer', abbreviation: 'Fg Offr', rankLevel: 10, insigniaDescription: 'One medium sky-blue band.', equivalentNote: 'Lieutenant / Sub Lieutenant', isCommissioned: true },
      ],
    },
    {
      name: 'Warrant Officers',
      slug: 'iaf-warrant',
      description: 'Senior enlisted specialists bridging technical crews and commissioning leadership.',
      entryPaths: 'Merit-based advancement from experienced airmen trades.',
      roleSummary: 'Fleet readiness supervision, hangar quality assurance, and flight-line standards.',
      approxShare: 12,
      sortOrder: 2,
      ranks: [
        { title: 'Master Warrant Officer', abbreviation: 'MWO', rankLevel: 11, insigniaDescription: 'National Emblem with laurel wreath.', isCommissioned: false },
        { title: 'Warrant Officer', abbreviation: 'WO', rankLevel: 12, insigniaDescription: 'National Emblem sleeve insignia.', isCommissioned: false },
        { title: 'Junior Warrant Officer', abbreviation: 'JWO', rankLevel: 13, insigniaDescription: 'Single eagle emblem with chevron stripe.', isCommissioned: false },
      ],
    },
    {
      name: 'Airmen (Enlisted & Technical)',
      slug: 'iaf-airmen',
      description: 'Aviation technicians, radar operators, airframe specialists, and administrative airmen sustaining airpower.',
      entryPaths: 'Agniveer Vayu (Science / Non-Science technical and support streams).',
      roleSummary: 'Avionics maintenance, air traffic support, ground logistics, and station operations.',
      approxShare: 78,
      sortOrder: 3,
      ranks: [
        { title: 'Sergeant', abbreviation: 'Sgt', rankLevel: 14, insigniaDescription: 'Three chevrons surmounted by eagle emblem.', isCommissioned: false },
        { title: 'Corporal', abbreviation: 'Cpl', rankLevel: 15, insigniaDescription: 'Two chevrons surmounted by eagle emblem.', isCommissioned: false },
        { title: 'Leading Aircraftman', abbreviation: 'LAC', rankLevel: 16, insigniaDescription: 'Propeller insignia sleeve badge.', isCommissioned: false },
        { title: 'Aircraftman', abbreviation: 'AC', rankLevel: 17, insigniaDescription: 'Standard trainee/entry uniform.', isCommissioned: false },
      ],
    },
  ]);

  // 7. Equipment Categories (ALL requested categories included)
  const createEqCats = async (
    branchId: string,
    cats: Array<{ name: string; slug: string; description: string; imageUrl: string; sortOrder: number }>,
  ) => {
    const map = new Map<string, string>();
    for (const c of cats) {
      const record = await prisma.equipmentCategory.upsert({
        where: { branchId_slug: { branchId, slug: c.slug } },
        update: { name: c.name, description: c.description, imageUrl: c.imageUrl },
        create: { branchId, ...c },
      });
      map.set(c.slug, record.id);
    }
    return map;
  };

  const armyCats = await createEqCats(army.id, [
    { name: 'Main Battle Tanks', slug: 'main-battle-tanks', description: 'Armoured tracked platforms providing mobility and protection (public overview).', imageUrl: '/images/branch-army.jpg', sortOrder: 1 },
    { name: 'Infantry Fighting Vehicles', slug: 'infantry-fighting-vehicles', description: 'Mechanised tracked carriers supporting infantry movement.', imageUrl: '/images/army-infantry.jpg', sortOrder: 2 },
    { name: 'Artillery Systems', slug: 'artillery-systems', description: 'Publicly documented towed and self-propelled artillery classes.', imageUrl: '/images/army-artillery.jpg', sortOrder: 3 },
    { name: 'Engineering Vehicles', slug: 'engineering-vehicles', description: 'Bridging, recovery, and humanitarian clearing engineering vehicles.', imageUrl: '/images/army-infantry.jpg', sortOrder: 4 },
    { name: 'Logistics Vehicles', slug: 'logistics-vehicles', description: 'All-terrain supply, utility, and transport vehicle families.', imageUrl: '/images/army-infantry.jpg', sortOrder: 5 },
    { name: 'Communication Equipment', slug: 'communication-equipment', description: 'Publicly noted secure tactical and satellite communications categories.', imageUrl: '/images/branch-army.jpg', sortOrder: 6 },
    { name: 'Personal Protective Equipment', slug: 'personal-protective-equipment', description: 'Ballistic helmets, modular vests, and extreme cold-weather gear.', imageUrl: '/images/branch-army.jpg', sortOrder: 7 },
    { name: 'Small Arms (Catalogue Only)', slug: 'small-arms', description: 'High-level informational catalogue entries only. No operational instructions.', imageUrl: '/images/army-artillery.jpg', sortOrder: 8 },
  ]);

  const navyCats = await createEqCats(navy.id, [
    { name: 'Aircraft Carriers', slug: 'aircraft-carriers', description: 'Flagship sea-control platforms supporting carrier-borne aviation.', imageUrl: '/images/branch-navy.jpg', sortOrder: 1 },
    { name: 'Destroyers', slug: 'destroyers', description: 'Multi-role guided-missile surface combatants.', imageUrl: '/images/branch-navy.jpg', sortOrder: 2 },
    { name: 'Frigates', slug: 'frigates', description: 'Stealth multi-mission escort vessels for blue-water operations.', imageUrl: '/images/branch-navy.jpg', sortOrder: 3 },
    { name: 'Corvettes', slug: 'corvettes', description: 'Agile coastal and littoral multi-role surface ships.', imageUrl: '/images/branch-navy.jpg', sortOrder: 4 },
    { name: 'Submarines', slug: 'submarines', description: 'Sub-surface conventional and strategic deterrence classes (public overview).', imageUrl: '/images/branch-navy.jpg', sortOrder: 5 },
    { name: 'Patrol Vessels', slug: 'patrol-vessels', description: 'Offshore patrol vessels supporting EEZ vigilance and anti-piracy.', imageUrl: '/images/branch-navy.jpg', sortOrder: 6 },
    { name: 'Landing and Support Vessels', slug: 'landing-support-vessels', description: 'Amphibious transport docks, tankers, and HADR relief ships.', imageUrl: '/images/branch-navy.jpg', sortOrder: 7 },
    { name: 'Naval Helicopters', slug: 'naval-helicopters', description: 'Shipborne utility, search-and-rescue, and multi-role rotorcraft.', imageUrl: '/images/branch-airforce.jpg', sortOrder: 8 },
    { name: 'Maritime Patrol Aircraft', slug: 'maritime-patrol-aircraft', description: 'Long-range maritime domain awareness and SAR aircraft.', imageUrl: '/images/branch-airforce.jpg', sortOrder: 9 },
  ]);

  const iafCats = await createEqCats(airForce.id, [
    { name: 'Fighter Aircraft', slug: 'fighter-aircraft', description: 'Multi-role and air-superiority fixed-wing aircraft (public records).', imageUrl: '/images/branch-airforce.jpg', sortOrder: 1 },
    { name: 'Transport Aircraft', slug: 'transport-aircraft', description: 'Strategic and tactical airlift fleets supporting HADR and logistics.', imageUrl: '/images/branch-airforce.jpg', sortOrder: 2 },
    { name: 'Trainer Aircraft', slug: 'trainer-aircraft', description: 'Basic, intermediate, and advanced jet trainer aircraft.', imageUrl: '/images/branch-airforce.jpg', sortOrder: 3 },
    { name: 'Helicopters', slug: 'helicopters', description: 'Utility, heavy-lift, and high-altitude rescue rotorcraft.', imageUrl: '/images/branch-airforce.jpg', sortOrder: 4 },
    { name: 'Surveillance Aircraft', slug: 'surveillance-aircraft', description: 'General public overview of airborne early warning and observation platforms.', imageUrl: '/images/branch-airforce.jpg', sortOrder: 5 },
    { name: 'Support Aircraft', slug: 'support-aircraft', description: 'Aerial refuelling and VIP/special mission support aircraft.', imageUrl: '/images/branch-airforce.jpg', sortOrder: 6 },
  ]);

  // 8. Equipment Catalogue (publicly documented & non-sensitive)
  const equipmentDefs = [
    // ARMY
    {
      branchId: army.id,
      categoryId: armyCats.get('main-battle-tanks')!,
      authorId: armyAdmin.id,
      name: 'Arjun MBT Mk-1A',
      slug: 'arjun-mbt-mk1a',
      designation: 'Main Battle Tank',
      originCountry: 'India',
      manufacturer: 'DRDO / CVRDE & Heavy Vehicles Factory Avadi',
      inductedYear: 2021,
      serviceStatus: 'In Service (Public Record)',
      summary: 'Indigenously designed main battle tank engineered for desert and plains operations with composite armour protection.',
      description: 'Developed under the Defence Research and Development Organisation (DRDO), the Arjun Mk-1A represents a landmark milestone in indigenous Indian armoured vehicle design, featuring enhanced crew comfort, modern fire-control concepts, and upgraded mobility.',
      specifications: { Crew: '4 (Public Spec)', Type: 'Main Battle Tank', WeightClass: '~68 Tonnes (Approx.)', Propulsion: 'High-output Diesel Engine', Origin: 'Indigenous (India)' },
      imageUrl: '/images/branch-army.jpg',
      isFeatured: true,
    },
    {
      branchId: army.id,
      categoryId: armyCats.get('main-battle-tanks')!,
      authorId: armyAdmin.id,
      name: 'T-90S Bhishma',
      slug: 't-90s-bhishma',
      designation: 'Main Battle Tank',
      originCountry: 'Russia / India (Licensed)',
      manufacturer: 'Uralvagonzavod / HVF Avadi',
      inductedYear: 2003,
      serviceStatus: 'In Service (Public Record)',
      summary: 'Tracked armoured platform widely documented as a cornerstone of Indian mechanised formations.',
      description: 'License-assembled in India at Heavy Vehicles Factory, Avadi, the T-90S Bhishma combines low silhouette, high power-to-weight mobility, and modular protection suitable for varied plains and desert environments.',
      specifications: { Crew: '3 (Public Spec)', Type: 'Main Battle Tank', WeightClass: '~46–48 Tonnes (Approx.)', Propulsion: 'V-92S2 Diesel Engine', Production: 'Licensed in India' },
      imageUrl: '/images/branch-army.jpg',
      isFeatured: false,
    },
    {
      branchId: army.id,
      categoryId: armyCats.get('infantry-fighting-vehicles')!,
      authorId: armyAdmin.id,
      name: 'BMP-2 Sarath',
      slug: 'bmp-2-sarath',
      designation: 'Infantry Fighting Vehicle',
      originCountry: 'India / USSR (Licensed)',
      manufacturer: 'Ordnance Factory Medak',
      inductedYear: 1987,
      serviceStatus: 'In Service (Public Record)',
      summary: 'Amphibious tracked infantry carrier manufactured indigenously under license in Telangana.',
      description: 'The Sarath provides protected cross-country mobility for mechanised infantry squads and serves as the baseline chassis for multiple command, ambulance, and engineering variants.',
      specifications: { Role: 'Tracked Infantry Mobility', Mobility: 'Amphibious capable', CrewAndSquad: '3 Crew + Infantry Squad', Manufacturer: 'AVNL / Medak' },
      imageUrl: '/images/army-infantry.jpg',
      isFeatured: false,
    },
    {
      branchId: army.id,
      categoryId: armyCats.get('artillery-systems')!,
      authorId: armyAdmin.id,
      name: 'Dhanush Howitzer',
      slug: 'dhanush-howitzer',
      designation: 'Towed Artillery System',
      originCountry: 'India',
      manufacturer: 'Gun Carriage Factory Jabalpur (AWEIL)',
      inductedYear: 2019,
      serviceStatus: 'In Service (Public Record)',
      summary: 'Indigenous 155mm/45-calibre towed howitzer built for rugged high-altitude and plains terrain.',
      description: 'Dhanush demonstrates domestic artillery engineering capability with automated laying concepts, electronic navigation aids, and high indigenous content verified across extreme climates.',
      specifications: { CalibreClass: '155 mm / 45 cal (Public)', Type: 'Towed Howitzer', Origin: 'India (Indigenous)', Environment: 'Plains & High-Altitude' },
      imageUrl: '/images/army-artillery.jpg',
      isFeatured: true,
    },
    {
      branchId: army.id,
      categoryId: armyCats.get('artillery-systems')!,
      authorId: armyAdmin.id,
      name: 'K9 Vajra-T',
      slug: 'k9-vajra-t',
      designation: 'Self-Propelled Howitzer',
      originCountry: 'India / South Korea',
      manufacturer: 'Larsen & Toubro (Hazira)',
      inductedYear: 2018,
      serviceStatus: 'In Service (Public Record)',
      summary: 'Tracked self-propelled artillery platform co-developed for high mobility across deserts and mountains.',
      description: 'Manufactured in India with significant domestic subsystem integration, K9 Vajra-T illustrates successful public-private defence manufacturing under Make in India.',
      specifications: { Type: 'Tracked Self-Propelled', CalibreClass: '155 mm / 52 cal (Public)', Manufacturer: 'L&T Defence, India', Program: 'Make in India' },
      imageUrl: '/images/army-artillery.jpg',
      isFeatured: false,
    },
    {
      branchId: army.id,
      categoryId: armyCats.get('engineering-vehicles')!,
      authorId: armyAdmin.id,
      name: 'Sarvatra Bridge System',
      slug: 'sarvatra-bridge-system',
      designation: 'Mobile Bridging Vehicle',
      originCountry: 'India',
      manufacturer: 'DRDO / BEML',
      inductedYear: 2000,
      serviceStatus: 'In Service (Public Record)',
      summary: 'Truck-mounted multi-span mobile bridging system aiding rapid disaster and mobility engineering.',
      description: 'Widely recognized in both defence engineering and humanitarian flood-relief operations, the Sarvatra system rapidly spans rivers, canals, and damaged road gaps.',
      specifications: { Type: 'Mobile Multi-Span Bridge', Chassis: '8x8 High-Mobility Truck', Developer: 'DRDO & BEML', DualUse: 'HADR / Flood Relief' },
      imageUrl: '/images/army-infantry.jpg',
      isFeatured: false,
    },
    {
      branchId: army.id,
      categoryId: armyCats.get('logistics-vehicles')!,
      authorId: armyAdmin.id,
      name: 'Ashok Leyland Stallion 4x4',
      slug: 'stallion-4x4-logistics',
      designation: 'Logistics Transport Vehicle',
      originCountry: 'India',
      manufacturer: 'Ashok Leyland Defence Systems',
      inductedYear: 1996,
      serviceStatus: 'In Service (Public Record)',
      summary: 'Workhorse all-terrain troop and cargo transport truck serving from coastal plains to Ladakh.',
      description: 'The Stallion series forms a major portion of India’s military logistics backbone, transporting essential rations, engineering materials, and relief supplies.',
      specifications: { Configuration: '4x4 / 6x6 Family', PayloadClass: '5-Tonne Class (Public)', Application: 'Logistics & Relief', Manufacturer: 'India' },
      imageUrl: '/images/army-infantry.jpg',
      isFeatured: false,
    },
    {
      branchId: army.id,
      categoryId: armyCats.get('communication-equipment')!,
      authorId: armyAdmin.id,
      name: 'ASCON Digital Backbone (Public Overview)',
      slug: 'ascon-digital-backbone',
      designation: 'Communication Network',
      originCountry: 'India',
      manufacturer: 'Bharat Electronics Limited (BEL)',
      inductedYear: 2020,
      serviceStatus: 'Modernizing (Public Record)',
      summary: 'High-level public overview of static optical and digital communications infrastructure.',
      description: 'Modern defence communication networks prioritize resilience, redundancy, and disaster-proof connectivity. No sensitive architecture or frequency details are presented on this public demo site.',
      specifications: { Category: 'Strategic Telecom (Public)', Partner: 'BEL / Indigenous', Scope: 'Informational Entry Only' },
      imageUrl: '/images/branch-army.jpg',
      isFeatured: false,
    },
    {
      branchId: army.id,
      categoryId: armyCats.get('personal-protective-equipment')!,
      authorId: armyAdmin.id,
      name: 'Indigenous Ballistic Helmet & Modular Vest',
      slug: 'indigenous-ballistic-ppe',
      designation: 'Personal Protective Gear',
      originCountry: 'India',
      manufacturer: 'MKU / Indian Defence MSMEs',
      inductedYear: 2019,
      serviceStatus: 'In Service (Public Record)',
      summary: 'Lightweight ergonomic personal protection systems engineered for high-altitude and desert comfort.',
      description: 'Modern Indian defence PPE programs emphasize reduced soldier load, thermal breathability, modular attachment mounts, and compatibility with optical aids.',
      specifications: { Category: 'Protective Equipment', Focus: 'Ergonomics & Weight Reduction', Manufacturing: 'Indigenous MSME Ecosystem' },
      imageUrl: '/images/branch-army.jpg',
      isFeatured: false,
    },
    {
      branchId: army.id,
      categoryId: armyCats.get('small-arms')!,
      authorId: armyAdmin.id,
      name: 'Small Arms Reference Index (Catalogue Only)',
      slug: 'small-arms-reference-index',
      designation: 'Historical & Cataloguing Entry',
      originCountry: 'Various (Public Record)',
      manufacturer: 'Publicly Documented Manufacturers',
      inductedYear: 2020,
      serviceStatus: 'Catalogue Reference',
      summary: 'Non-operational informational placeholder listing publicly known infantry weapon categories for archival completeness.',
      description: 'In accordance with responsible public-portal policy, this platform provides only high-level historical and cataloguing references without any operational, maintenance, or tactical instructions.',
      specifications: { Notice: 'Cataloguing Only', Policy: 'No Operational Instructions', Classification: 'Public / Non-Sensitive' },
      imageUrl: '/images/army-artillery.jpg',
      isFeatured: false,
    },

    // NAVY
    {
      branchId: navy.id,
      categoryId: navyCats.get('aircraft-carriers')!,
      authorId: navyAdmin.id,
      name: 'INS Vikrant (IAC-1)',
      slug: 'ins-vikrant-iac1',
      designation: 'Indigenous Aircraft Carrier',
      originCountry: 'India',
      manufacturer: 'Cochin Shipyard Limited (CSL)',
      inductedYear: 2022,
      serviceStatus: 'In Service (Public Record)',
      summary: 'India’s first indigenously designed and constructed aircraft carrier symbolizing maritime self-reliance.',
      description: 'Commissioned on 2 September 2022 in Kochi, INS Vikrant honours the legacy of its illustrious 1971 predecessor. Built using indigenous warship-grade steel, it places India among a select group of nations capable of designing and building aircraft carriers.',
      specifications: { Length: '~262 m (Public Spec)', Displacement: '~45,000 Tonnes (Approx.)', Propulsion: '4 Gas Turbines (COGAG)', Builder: 'Cochin Shipyard Ltd.' },
      imageUrl: '/images/branch-navy.jpg',
      isFeatured: true,
    },
    {
      branchId: navy.id,
      categoryId: navyCats.get('destroyers')!,
      authorId: navyAdmin.id,
      name: 'Visakhapatnam-Class Destroyer',
      slug: 'visakhapatnam-class-destroyer',
      designation: 'Guided-Missile Destroyer (P-15B)',
      originCountry: 'India',
      manufacturer: 'Mazagon Dock Shipbuilders Limited (MDL)',
      inductedYear: 2021,
      serviceStatus: 'In Service (Public Record)',
      summary: 'Modern stealth-shaped multi-role surface destroyer designed by the Warship Design Bureau.',
      description: 'Featuring advanced domestic ship-building practices, high automation, and versatile maritime domain capabilities, the Project 15B class anchors modern Indian surface task groups.',
      specifications: { Length: '~163 m (Public Spec)', Displacement: '~7,400 Tonnes (Approx.)', Class: 'Project 15B', Builder: 'MDL Mumbai' },
      imageUrl: '/images/branch-navy.jpg',
      isFeatured: true,
    },
    {
      branchId: navy.id,
      categoryId: navyCats.get('frigates')!,
      authorId: navyAdmin.id,
      name: 'Shivalik-Class Frigate',
      slug: 'shivalik-class-frigate',
      designation: 'Multi-Role Stealth Frigate (P-17)',
      originCountry: 'India',
      manufacturer: 'Mazagon Dock Shipbuilders Limited',
      inductedYear: 2010,
      serviceStatus: 'In Service (Public Record)',
      summary: 'India’s first indigenous class of stealth frigates engineered for ocean-going escort missions.',
      description: 'Incorporating reduced acoustic, infrared, and radar signature design principles, the Shivalik class laid the engineering foundation for subsequent Project 17A frigates.',
      specifications: { Displacement: '~6,200 Tonnes (Approx.)', Length: '~142.5 m (Public Spec)', Origin: 'Indigenous Design', Role: 'Multi-Role Escort' },
      imageUrl: '/images/branch-navy.jpg',
      isFeatured: false,
    },
    {
      branchId: navy.id,
      categoryId: navyCats.get('corvettes')!,
      authorId: navyAdmin.id,
      name: 'Kamorta-Class Corvette',
      slug: 'kamorta-class-corvette',
      designation: 'Multi-Role Corvette (P-28)',
      originCountry: 'India',
      manufacturer: 'GRSE Kolkata',
      inductedYear: 2014,
      serviceStatus: 'In Service (Public Record)',
      summary: 'Indigenous corvette class with extensive domestic steel and carbon-composite superstructure.',
      description: 'Built by Garden Reach Shipbuilders & Engineers, the Kamorta class features high indigenous content and modular habitability for extended littoral patrol deployments.',
      specifications: { Displacement: '~3,300 Tonnes (Approx.)', Length: '~109 m (Public Spec)', Builder: 'GRSE Kolkata', Origin: 'Indigenous' },
      imageUrl: '/images/branch-navy.jpg',
      isFeatured: false,
    },
    {
      branchId: navy.id,
      categoryId: navyCats.get('submarines')!,
      authorId: navyAdmin.id,
      name: 'Kalvari-Class Submarine',
      slug: 'kalvari-class-submarine',
      designation: 'Diesel-Electric Submarine (P-75)',
      originCountry: 'India / France',
      manufacturer: 'MDL Mumbai / Naval Group',
      inductedYear: 2017,
      serviceStatus: 'In Service (Public Record)',
      summary: 'Conventional Scorpène-based submarine class built under technology transfer in Mumbai.',
      description: 'Publicly listed under Project 75, the Kalvari class represents quiet conventional submarine construction supporting maritime deterrence and regional training.',
      specifications: { Type: 'Conventional Diesel-Electric', Program: 'Project 75 (Public)', Builder: 'MDL Mumbai', Classification: 'Public Overview Only' },
      imageUrl: '/images/branch-navy.jpg',
      isFeatured: true,
    },
    {
      branchId: navy.id,
      categoryId: navyCats.get('patrol-vessels')!,
      authorId: navyAdmin.id,
      name: 'Saryu-Class Offshore Patrol Vessel',
      slug: 'saryu-class-opv',
      designation: 'Offshore Patrol Vessel',
      originCountry: 'India',
      manufacturer: 'Goa Shipyard Limited',
      inductedYear: 2013,
      serviceStatus: 'In Service (Public Record)',
      summary: 'Versatile patrol vessel deployed for coastal surveillance, anti-piracy, and maritime assistance.',
      description: 'Constructed by Goa Shipyard Limited, Saryu-class ships regularly participate in friendly port visits, search-and-rescue, and Exclusive Economic Zone monitoring.',
      specifications: { Displacement: '~2,200 Tonnes (Approx.)', Builder: 'Goa Shipyard Ltd.', Role: 'EEZ Patrol & SAR' },
      imageUrl: '/images/branch-navy.jpg',
      isFeatured: false,
    },
    {
      branchId: navy.id,
      categoryId: navyCats.get('landing-support-vessels')!,
      authorId: navyAdmin.id,
      name: 'INS Jalashwa (HADR / LPD)',
      slug: 'ins-jalashwa-lpd',
      designation: 'Amphibious Transport Dock',
      originCountry: 'USA / India (Operated)',
      manufacturer: 'Acquired 2007 (Public Record)',
      inductedYear: 2007,
      serviceStatus: 'In Service (Public Record)',
      summary: 'Large-deck amphibious support ship prominent in international humanitarian relief missions.',
      description: 'INS Jalashwa has repeatedly led overseas relief, medical aid, and citizen evacuation missions across the Indian Ocean Region.',
      specifications: { Type: 'Landing Platform Dock', Highlight: 'HADR Operations', Role: 'Sealift & Humanitarian Aid' },
      imageUrl: '/images/branch-navy.jpg',
      isFeatured: false,
    },
    {
      branchId: navy.id,
      categoryId: navyCats.get('naval-helicopters')!,
      authorId: navyAdmin.id,
      name: 'MH-60R Seahawk (Public Profile)',
      slug: 'mh-60r-seahawk',
      designation: 'Multi-Role Maritime Helicopter',
      originCountry: 'USA',
      manufacturer: 'Sikorsky / Lockheed Martin',
      inductedYear: 2024,
      serviceStatus: 'In Service (Public Record)',
      summary: 'All-weather shipborne helicopter supporting maritime safety, SAR, and utility roles.',
      description: 'Operating from modern destroyer and frigate decks, the MH-60R augments maritime domain awareness and search-and-rescue reach.',
      specifications: { Role: 'Maritime Utility / SAR', Platform: 'Shipborne Rotary-Wing', Crew: '3–4 (Public Spec)' },
      imageUrl: '/images/branch-airforce.jpg',
      isFeatured: false,
    },
    {
      branchId: navy.id,
      categoryId: navyCats.get('maritime-patrol-aircraft')!,
      authorId: navyAdmin.id,
      name: 'P-8I Neptune (Public Profile)',
      slug: 'p-8i-neptune',
      designation: 'Long-Range Maritime Patrol Aircraft',
      originCountry: 'USA',
      manufacturer: 'Boeing Defense',
      inductedYear: 2013,
      serviceStatus: 'In Service (Public Record)',
      summary: 'Long-endurance maritime patrol and disaster-reconnaissance aircraft derived from the 737 airframe.',
      description: 'Publicly credited with strengthening Indian Ocean search-and-rescue coordination and disaster assessment capabilities.',
      specifications: { BaseAirframe: 'Boeing 737-800 derivative', Role: 'Maritime Patrol & SAR', Status: 'Public Record' },
      imageUrl: '/images/branch-airforce.jpg',
      isFeatured: false,
    },

    // AIR FORCE
    {
      branchId: airForce.id,
      categoryId: iafCats.get('fighter-aircraft')!,
      authorId: iafEditor.id,
      name: 'HAL Tejas LCA (Mk-1)',
      slug: 'hal-tejas-lca-mk1',
      designation: 'Light Combat Aircraft',
      originCountry: 'India',
      manufacturer: 'Hindustan Aeronautics Limited (HAL)',
      inductedYear: 2016,
      serviceStatus: 'In Service (Public Record)',
      summary: 'Indigenous single-engine delta-wing multi-role fighter representing Indian aerospace engineering.',
      description: 'Designed by the Aeronautical Development Agency (ADA) and manufactured by HAL in Bengaluru, Tejas showcases indigenous composite airframes, fly-by-wire avionics, and glass-cockpit ergonomics.',
      specifications: { WingDesign: 'Tailless Compound Delta', Manufacturer: 'HAL Bengaluru', Origin: 'Indigenous (India)', Crew: '1 Pilot (Twin Trainer variant)' },
      imageUrl: '/images/branch-airforce.jpg',
      isFeatured: true,
    },
    {
      branchId: airForce.id,
      categoryId: iafCats.get('fighter-aircraft')!,
      authorId: iafEditor.id,
      name: 'Dassault Rafale (Public Profile)',
      slug: 'dassault-rafale',
      designation: 'Multi-Role Fighter Aircraft',
      originCountry: 'France',
      manufacturer: 'Dassault Aviation',
      inductedYear: 2020,
      serviceStatus: 'In Service (Public Record)',
      summary: 'Twin-engine omni-role delta-wing fighter providing modern aerial deterrence and versatility.',
      description: 'Inducted at Air Force Station Ambala, the Rafale is publicly noted for its aerodynamic agility, avionics fusion, and versatile air-policing capability.',
      specifications: { Configuration: 'Twin-Engine Canard Delta', Manufacturer: 'Dassault Aviation', Crew: '1 or 2', Origin: 'France' },
      imageUrl: '/images/branch-airforce.jpg',
      isFeatured: true,
    },
    {
      branchId: airForce.id,
      categoryId: iafCats.get('fighter-aircraft')!,
      authorId: iafEditor.id,
      name: 'Su-30MKI',
      slug: 'su-30mki',
      designation: 'Air Superiority / Multi-Role',
      originCountry: 'Russia / India (HAL)',
      manufacturer: 'Sukhoi / HAL Nashik',
      inductedYear: 2002,
      serviceStatus: 'In Service (Public Record)',
      summary: 'Twin-seat heavy multi-role fighter license-manufactured extensively by HAL in India.',
      description: 'The Su-30MKI forms a prominent pillar of the IAF’s modern fleet, regularly showcased during Republic Day flypasts and international goodwill exercises.',
      specifications: { Crew: '2', Engines: 'Twin Thrust-Vectoring', Production: 'License-built by HAL', Class: 'Heavy Multi-Role' },
      imageUrl: '/images/branch-airforce.jpg',
      isFeatured: false,
    },
    {
      branchId: airForce.id,
      categoryId: iafCats.get('transport-aircraft')!,
      authorId: iafEditor.id,
      name: 'C-17 Globemaster III',
      slug: 'c-17-globemaster-iii',
      designation: 'Strategic Heavy Airlifter',
      originCountry: 'USA',
      manufacturer: 'Boeing',
      inductedYear: 2013,
      serviceStatus: 'In Service (Public Record)',
      summary: 'Heavy strategic transport aircraft celebrated for global humanitarian aid and evacuation missions.',
      description: 'Regularly deployed across continents for disaster relief, medical oxygen logistics, and citizen rescue operations, the C-17 enables rapid heavy-lift reach.',
      specifications: { Role: 'Strategic Heavy Airlift', PayloadClass: '~77 Tonnes (Public Spec)', Engines: '4 Turbofans', Highlight: 'Global HADR Missions' },
      imageUrl: '/images/branch-airforce.jpg',
      isFeatured: true,
    },
    {
      branchId: airForce.id,
      categoryId: iafCats.get('transport-aircraft')!,
      authorId: iafEditor.id,
      name: 'C-295MW Transport',
      slug: 'c-295mw-transport',
      designation: 'Tactical Medium Transport',
      originCountry: 'Spain / India (Tata-Airbus)',
      manufacturer: 'Airbus Defence / Tata Advanced Systems',
      inductedYear: 2023,
      serviceStatus: 'Inducting (Public Record)',
      summary: 'First private-sector military aircraft manufacturing program in India based in Vadodara.',
      description: 'The C-295 program strengthens domestic aerospace manufacturing and supports short-runway cargo, medical evacuation, and relief operations.',
      specifications: { Program: 'Make in India (Vadodara)', Role: 'Tactical Medium Airlift', Engines: 'Twin Turboprop' },
      imageUrl: '/images/branch-airforce.jpg',
      isFeatured: false,
    },
    {
      branchId: airForce.id,
      categoryId: iafCats.get('trainer-aircraft')!,
      authorId: iafEditor.id,
      name: 'HAL Hawk Mk-132',
      slug: 'hal-hawk-mk132',
      designation: 'Advanced Jet Trainer',
      originCountry: 'UK / India (HAL)',
      manufacturer: 'BAE Systems / HAL',
      inductedYear: 2008,
      serviceStatus: 'In Service (Public Record)',
      summary: 'Tandem-seat advanced jet trainer preparing fighter pilots for high-performance cockpits.',
      description: 'Also flown by the celebrated Surya Kiran Aerobatic Team, the Hawk bridges foundational flying instruction and operational multi-role aircraft.',
      specifications: { Role: 'Advanced Jet Training', Seating: 'Tandem 2-Seat', DisplayTeam: 'Surya Kiran (SKAT)' },
      imageUrl: '/images/branch-airforce.jpg',
      isFeatured: false,
    },
    {
      branchId: airForce.id,
      categoryId: iafCats.get('helicopters')!,
      authorId: iafEditor.id,
      name: 'HAL Dhruv ALH',
      slug: 'hal-dhruv-alh',
      designation: 'Advanced Light Helicopter',
      originCountry: 'India',
      manufacturer: 'Hindustan Aeronautics Limited',
      inductedYear: 2002,
      serviceStatus: 'In Service (Public Record)',
      summary: 'Twin-engine indigenous utility helicopter serving all three branches and civil rescue missions.',
      description: 'Famed for high-altitude rescue reliability in the Himalayas and flown by the Sarang Helicopter Display Team, Dhruv is a tri-service indigenous success.',
      specifications: { Origin: 'Indigenous (India)', Role: 'Utility / High-Altitude SAR', DisplayTeam: 'Sarang Team', TriService: 'Yes' },
      imageUrl: '/images/branch-airforce.jpg',
      isFeatured: true,
    },
    {
      branchId: airForce.id,
      categoryId: iafCats.get('surveillance-aircraft')!,
      authorId: iafEditor.id,
      name: 'Netra AEW&C (Public Overview)',
      slug: 'netra-aewc',
      designation: 'Airborne Observation Platform',
      originCountry: 'India / Brazil',
      manufacturer: 'DRDO / Embraer ERJ-145',
      inductedYear: 2017,
      serviceStatus: 'In Service (Public Record)',
      summary: 'General public overview of India’s indigenous airborne early warning radar integration effort.',
      description: 'Mounted on a regional jet platform, Netra showcases DRDO’s radar and systems-integration capability. Only non-sensitive public summary facts are displayed.',
      specifications: { Platform: 'ERJ-145 Regional Jet', Developer: 'DRDO / CABS', Notice: 'Public Summary Only' },
      imageUrl: '/images/branch-airforce.jpg',
      isFeatured: false,
    },
    {
      branchId: airForce.id,
      categoryId: iafCats.get('support-aircraft')!,
      authorId: iafEditor.id,
      name: 'IL-78MKI Aerial Refueller',
      slug: 'il-78mki-refueller',
      designation: 'Air-to-Air Refuelling Tanker',
      originCountry: 'Russia / Uzbekistan',
      manufacturer: 'Ilyushin',
      inductedYear: 2003,
      serviceStatus: 'In Service (Public Record)',
      summary: 'Four-engine aerial refuelling support aircraft extending long-range endurance and ferry reach.',
      description: 'Derived from the IL-76 strategic transport airframe, the IL-78MKI supports long-distance training exercises and international humanitarian transits.',
      specifications: { Role: 'Aerial Refuelling Support', BaseAirframe: 'IL-76 Derivative', Engines: '4 Turbofans' },
      imageUrl: '/images/branch-airforce.jpg',
      isFeatured: false,
    },
  ];

  for (const eq of equipmentDefs) {
    await prisma.equipmentCatalogue.upsert({
      where: { slug: eq.slug },
      update: {
        name: eq.name,
        summary: eq.summary,
        description: eq.description,
        specifications: eq.specifications,
        imageUrl: eq.imageUrl,
        isFeatured: eq.isFeatured,
        status: ContentStatus.PUBLISHED,
      },
      create: { ...eq, status: ContentStatus.PUBLISHED },
    });
  }

  // 9. Training Programs
  const trainingDefs = [
    {
      branchId: army.id,
      institution: 'National Defence Academy (NDA)',
      location: 'Khadakwasla, Pune',
      programName: 'Joint Services Pre-Commission Training',
      slug: 'nda-khadakwasla-joint',
      category: 'Joint Academy',
      duration: '3 Years',
      establishedYr: 1954,
      description: 'Premier tri-service academy where Army, Navy, and Air Force cadets train together in academics, character, and leadership.',
    },
    {
      branchId: army.id,
      institution: 'Indian Military Academy (IMA)',
      location: 'Dehradun, Uttarakhand',
      programName: 'Gentleman Cadet Commissioning Course',
      slug: 'ima-dehradun',
      category: 'Officer Training',
      duration: '12–18 Months',
      establishedYr: 1932,
      description: 'Trains officer cadets for permanent commission into various arms and services of the Indian Army.',
    },
    {
      branchId: army.id,
      institution: 'Officers Training Academy (OTA)',
      location: 'Chennai & Gaya',
      programName: 'Short Service Commission Course',
      slug: 'ota-chennai',
      category: 'Officer Training',
      duration: '49 Weeks',
      establishedYr: 1963,
      description: 'Prepares men and women graduate entrants for Short Service Commission leadership roles.',
    },
    {
      branchId: navy.id,
      institution: 'Indian Naval Academy (INA)',
      location: 'Ezhimala, Kerala',
      programName: 'Naval Officer B.Tech & Orientation',
      slug: 'ina-ezhimala',
      category: 'Officer Training',
      duration: '1–4 Years',
      establishedYr: 2009,
      description: 'Asia’s largest naval academy developing maritime leaders in navigation, marine engineering, and seamanship.',
    },
    {
      branchId: navy.id,
      institution: 'INS Venduruthy',
      location: 'Kochi, Kerala',
      programName: 'Professional Maritime Specialization',
      slug: 'ins-venduruthy-kochi',
      category: 'Specialization',
      duration: 'Variable Modules',
      establishedYr: 1943,
      description: 'Premier training establishment of the Southern Naval Command covering seamanship, navigation, and diving safety.',
    },
    {
      branchId: airForce.id,
      institution: 'Air Force Academy (AFA)',
      location: 'Dundigal, Hyderabad',
      programName: 'Flying & Ground Duty Commissioning',
      slug: 'afa-dundigal',
      category: 'Aviation Academy',
      duration: '1–1.5 Years',
      establishedYr: 1971,
      description: 'Cradle of military aviation in India preparing officers for flying, technical, and ground duty branches.',
    },
    {
      branchId: airForce.id,
      institution: 'Air Force Technical College (AFTC)',
      location: 'Jalahalli, Bengaluru',
      programName: 'Aeronautical Engineering Training',
      slug: 'aftc-bengaluru',
      category: 'Technical Training',
      duration: '52–74 Weeks',
      establishedYr: 1949,
      description: 'Trains aeronautical engineering officers in aerospace systems, avionics reliability, and quality assurance.',
    },
  ];

  for (const tp of trainingDefs) {
    await prisma.trainingProgram.upsert({
      where: { slug: tp.slug },
      update: { description: tp.description, duration: tp.duration },
      create: tp,
    });
  }

  // 10. Gallery Categories & Gallery Items
  const galCatDefs = [
    { name: 'Ceremonial & Heritage', slug: 'ceremonial-heritage', description: 'National parades, salutes, and institutional commemorations.', sortOrder: 1 },
    { name: 'Land Platforms', slug: 'land-platforms', description: 'Publicly documented armoured, artillery, and logistics showcases.', sortOrder: 2 },
    { name: 'Maritime Fleet', slug: 'maritime-fleet', description: 'Ocean-going carriers, destroyers, frigates, and submarines.', sortOrder: 3 },
    { name: 'Aviation & Airpower', slug: 'aviation-airpower', description: 'Formations, strategic transports, and rescue helicopters.', sortOrder: 4 },
  ];

  const galCats = new Map<string, string>();
  for (const gc of galCatDefs) {
    const rec = await prisma.galleryCategory.upsert({
      where: { slug: gc.slug },
      update: { name: gc.name, description: gc.description },
      create: gc,
    });
    galCats.set(gc.slug, rec.id);
  }

  const galleryDefs = [
    { branchId: null, categoryId: galCats.get('ceremonial-heritage')!, title: 'Unified Tri-Service Dusk Tribute', slug: 'tri-service-dusk-tribute', caption: 'Illustrative ceremonial silhouette representing unity across Army, Navy, and Air Force.', imageUrl: '/images/hero-unified.jpg', isFeatured: true },
    { branchId: army.id, categoryId: galCats.get('land-platforms')!, title: 'High-Altitude Armoured Readiness', slug: 'army-high-altitude-armour', caption: 'Representative main battle tank silhouette across Himalayan desert plateau terrain at sunrise.', imageUrl: '/images/branch-army.jpg', isFeatured: true },
    { branchId: army.id, categoryId: galCats.get('land-platforms')!, title: 'Mountain Valley Artillery Study', slug: 'army-mountain-artillery', caption: 'Towed artillery system positioned in a calm mountain valley during daylight showcase.', imageUrl: '/images/army-artillery.jpg', isFeatured: false },
    { branchId: army.id, categoryId: galCats.get('land-platforms')!, title: 'Desert Mechanised Column', slug: 'army-desert-column', caption: 'Infantry fighting vehicle moving gracefully across arid western tracks at dawn.', imageUrl: '/images/army-infantry.jpg', isFeatured: false },
    { branchId: navy.id, categoryId: galCats.get('maritime-fleet')!, title: 'Carrier Task Group Horizon', slug: 'navy-carrier-group', caption: 'Aircraft carrier and guided-missile destroyer cruising across calm blue ocean waters.', imageUrl: '/images/branch-navy.jpg', isFeatured: true },
    { branchId: navy.id, categoryId: galCats.get('maritime-fleet')!, title: 'Stealth Destroyer at Dusk', slug: 'navy-stealth-destroyer', caption: 'Modern naval surface combatant navigating deep blue Arabian Sea twilight.', imageUrl: '/images/branch-navy.jpg', isFeatured: false },
    { branchId: navy.id, categoryId: galCats.get('maritime-fleet')!, title: 'Sub-Surface Patrol Study', slug: 'navy-submarine-surface', caption: 'Conventional submarine surfacing quietly against a misty midnight-blue horizon.', imageUrl: '/images/branch-navy.jpg', isFeatured: false },
    { branchId: airForce.id, categoryId: galCats.get('aviation-airpower')!, title: 'Delta Formation Above Clouds', slug: 'iaf-delta-formation', caption: 'Symmetrical three-aircraft delta-wing formation soaring in crisp blue twilight skies.', imageUrl: '/images/branch-airforce.jpg', isFeatured: true },
    { branchId: airForce.id, categoryId: galCats.get('aviation-airpower')!, title: 'Strategic Airlift at Dawn', slug: 'iaf-strategic-airlift', caption: 'Heavy transport aircraft poised on a gleaming tarmac ahead of humanitarian airlift.', imageUrl: '/images/branch-airforce.jpg', isFeatured: false },
    { branchId: airForce.id, categoryId: galCats.get('aviation-airpower')!, title: 'Himalayan Rescue Rotorcraft', slug: 'iaf-himalayan-rotorcraft', caption: 'Utility helicopter soaring smoothly over misty pine ridges at first light.', imageUrl: '/images/branch-airforce.jpg', isFeatured: false },
  ];

  for (const g of galleryDefs) {
    await prisma.galleryItem.upsert({
      where: { slug: g.slug },
      update: { title: g.title, caption: g.caption, imageUrl: g.imageUrl, isFeatured: g.isFeatured },
      create: { ...g, status: ContentStatus.PUBLISHED },
    });
  }

  // 11. Public Announcements
  const announcementDefs = [
    {
      branchId: null,
      authorId: superAdmin.id,
      title: 'Annual Tri-Service Public Exhibition Schedule Announced (Demo)',
      slug: 'annual-tri-service-public-exhibition-demo',
      category: 'Public Event',
      priority: 'HIGH',
      summary: 'Educational outreach exhibitions showcasing historical heritage, humanitarian missions, and indigenous defence engineering.',
      content:
        'This fictional demonstration notice outlines an annual public outreach programme bringing together informational pavilions from the Indian Army, Indian Navy, and Indian Air Force. Students, educators, and citizens are invited to explore publicly documented engineering milestones, disaster-relief case studies, and career pathways across India’s tri-service academies.',
      imageUrl: '/images/hero-unified.jpg',
      publishedAt: new Date('2026-12-10T09:00:00Z'),
    },
    {
      branchId: army.id,
      authorId: armyAdmin.id,
      title: 'Indian Army Heritage Museum Digital Archive Update',
      slug: 'army-heritage-museum-digital-archive',
      category: 'Heritage',
      priority: 'STANDARD',
      summary: 'Public regimental timelines, insignia guides, and peacekeeping milestones have been expanded for researchers.',
      content:
        'The fictional public archive update adds structured historical notes across regimental traditions, engineering contributions to mountain infrastructure, and UN peacekeeping commendations. All content remains strictly public, educational, and non-operational.',
      imageUrl: '/images/army-artillery.jpg',
      publishedAt: new Date('2026-12-04T10:30:00Z'),
    },
    {
      branchId: navy.id,
      authorId: navyAdmin.id,
      title: 'Coastal Awareness & Maritime Heritage Week 2026',
      slug: 'coastal-awareness-maritime-heritage-2026',
      category: 'Outreach',
      priority: 'STANDARD',
      summary: 'Public lectures and ship-design showcases highlighting indigenous shipbuilding milestones.',
      content:
        'Maritime awareness events hosted across coastal cities celebrate India’s shipbuilding heritage from Cochin Shipyard, MDL, and GRSE, alongside public safety briefings on marine conservation and disaster resilience.',
      imageUrl: '/images/branch-navy.jpg',
      publishedAt: new Date('2026-11-28T08:00:00Z'),
    },
    {
      branchId: airForce.id,
      authorId: iafEditor.id,
      title: 'Aero-India Youth STEM Workshop Registrations Open (Demo)',
      slug: 'aero-india-youth-stem-workshop-demo',
      category: 'Education',
      priority: 'STANDARD',
      summary: 'Inspiring engineering students with aerodynamics, avionics safety, and humanitarian airlift seminars.',
      content:
        'In this demonstration announcement, aspiring aeronautical engineers can apply for open educational seminars featuring retired aviators, composite materials specialists, and weather forecasting officers.',
      imageUrl: '/images/branch-airforce.jpg',
      publishedAt: new Date('2026-11-18T11:00:00Z'),
    },
    {
      branchId: null,
      authorId: superAdmin.id,
      title: 'Unified Portal Notice: Fictional Portfolio Demonstration',
      slug: 'unified-portal-demonstration-notice',
      category: 'Platform Notice',
      priority: 'STANDARD',
      summary: 'All administrative records, accounts, and metrics shown in Bharat Defence are fictional demonstration data.',
      content:
        'Bharat Defence is an independent, full-stack portfolio demonstration platform built using Next.js, TypeScript, Prisma, PostgreSQL, and Docker. It contains zero classified information, zero operational data, and zero real personnel records. All descriptive equipment and rank data reflects publicly available encyclopedic facts.',
      imageUrl: '/images/hero-unified.jpg',
      publishedAt: new Date('2026-11-01T09:00:00Z'),
    },
  ];

  for (const a of announcementDefs) {
    await prisma.announcement.upsert({
      where: { slug: a.slug },
      update: { title: a.title, summary: a.summary, content: a.content },
      create: { ...a, status: ContentStatus.PUBLISHED },
    });
  }

  // 12. Sample Contact Messages (only insert if empty)
  const existingMsgs = await prisma.contactMessage.count();
  if (existingMsgs === 0) {
    await prisma.contactMessage.createMany({
      data: [
        {
          fullName: 'Dr. Kavita Iyer',
          email: 'kavita.iyer@university.demo',
          organization: 'National Maritime Studies Dept.',
          branchTopic: 'Indian Navy',
          subject: 'Educational Permission for Heritage Case Study',
          message: 'Requesting publicly cleared high-level timeline references for an undergraduate maritime history seminar.',
          status: MessageStatus.UNREAD,
        },
        {
          fullName: 'Rohan Kulkarni',
          email: 'rohan.k@student.demo',
          organization: 'Pune Engineering College',
          branchTopic: 'Indian Air Force',
          subject: 'AFCAT & Academy Information Inquiry',
          message: 'Where can students find official public career pathway brochures for aeronautical engineering branches?',
          status: MessageStatus.IN_REVIEW,
          adminNotes: 'Drafting reply with public portal links to NDA and AFA overview pages.',
        },
        {
          fullName: 'Meera Nair',
          email: 'meera.nair@press.demo',
          organization: 'Civic Heritage Journal',
          branchTopic: 'Indian Army',
          subject: 'Photo Credit Clarification',
          message: 'Checking attribution guidelines for citing demonstration heritage archive captions.',
          status: MessageStatus.RESOLVED,
          adminNotes: 'Responded confirming illustrative demo attribution.',
        },
      ],
    });
  }

  // 13. Sample Audit Logs (only insert if empty)
  const existingLogs = await prisma.auditLog.count();
  if (existingLogs === 0) {
    await prisma.auditLog.createMany({
      data: [
        {
          userId: superAdmin.id,
          actorEmail: superAdmin.email,
          action: AuditAction.CREATE,
          entityType: 'SYSTEM',
          summary: 'Initialized Bharat Defence demonstration seed data across Army, Navy, and Air Force.',
          ipAddress: '127.0.0.1',
        },
        {
          userId: armyAdmin.id,
          actorEmail: armyAdmin.email,
          action: AuditAction.PUBLISH,
          entityType: 'EQUIPMENT',
          summary: 'Published Arjun MBT Mk-1A public informational record.',
          ipAddress: '127.0.0.1',
        },
        {
          userId: navyAdmin.id,
          actorEmail: navyAdmin.email,
          action: AuditAction.PUBLISH,
          entityType: 'EQUIPMENT',
          summary: 'Published INS Vikrant (IAC-1) public carrier record.',
          ipAddress: '127.0.0.1',
        },
        {
          userId: iafEditor.id,
          actorEmail: iafEditor.email,
          action: AuditAction.UPDATE,
          entityType: 'ANNOUNCEMENT',
          summary: 'Updated Aero-India Youth STEM Workshop public release.',
          ipAddress: '127.0.0.1',
        },
      ],
    });
  }

  // 14. System Settings
  const settingsDefs = [
    { key: 'portal.title', value: 'Bharat Defence — Unified Platform', group: 'general', label: 'Portal Title', description: 'Primary display name shown across public headers and SEO metadata.' },
    { key: 'portal.tagline', value: 'One Nation. Three Forces. One Unified Digital Platform.', group: 'general', label: 'Portal Tagline', description: 'Hero subtitle displayed on the main landing page.' },
    { key: 'portal.demo_banner', value: 'true', group: 'compliance', label: 'Display Fictional Demo Banner', description: 'Shows a clear notice confirming all data is public/fictional demonstration content.' },
    { key: 'security.rate_limit_rpm', value: '60', group: 'security', label: 'API Rate Limit (req/min)', description: 'Maximum requests per minute per client IP on public endpoints.' },
    { key: 'security.session_hours', value: '24', group: 'security', label: 'Session Duration (Hours)', description: 'Maximum lifetime of authenticated HTTP-only session tokens.' },
    { key: 'contact.office_email', value: 'public-info@bharatdefence.demo', group: 'contact', label: 'Public Contact Email', description: 'Fictional public desk address displayed on the contact page.' },
  ];

  for (const s of settingsDefs) {
    await prisma.systemSetting.upsert({
      where: { key: s.key },
      update: { label: s.label, description: s.description },
      create: s,
    });
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
