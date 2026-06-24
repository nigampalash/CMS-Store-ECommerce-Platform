import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const Role = {
  STUDENT: 'STUDENT',
  PARENT: 'PARENT',
  CAMPUS_ADMIN: 'CAMPUS_ADMIN',
  SUPER_ADMIN: 'SUPER_ADMIN'
};

const Gender = {
  BOY: 'BOY',
  GIRL: 'GIRL',
  UNISEX: 'UNISEX'
};

async function main() {
  console.log('Seeding database...');

  // 1. Clean database
  await prisma.auditLog.deleteMany();
  await prisma.inventoryLog.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.review.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.uniformTrialBooking.deleteMany();
  await prisma.studentProfile.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();
  await prisma.coupon.deleteMany();

  // 2. Create Users
  const saltRounds = 10;
  const adminPasswordHash = await bcrypt.hash('admin123', saltRounds);
  const parentPasswordHash = await bcrypt.hash('parent123', saltRounds);
  const studentPasswordHash = await bcrypt.hash('student123', saltRounds);

  const superAdmin = await prisma.user.create({
    data: {
      name: 'CMS Super Admin',
      email: 'superadmin@cms.com',
      phone: '+919999999999',
      passwordHash: adminPasswordHash,
      role: Role.SUPER_ADMIN,
    },
  });

  const campusAdminGomti = await prisma.user.create({
    data: {
      name: 'Gomti Nagar Admin',
      email: 'gomtiadmin@cms.com',
      phone: '+918888888888',
      passwordHash: adminPasswordHash,
      role: Role.CAMPUS_ADMIN,
      campus: 'Gomti Nagar Campus',
    },
  });

  const campusAdminStation = await prisma.user.create({
    data: {
      name: 'Station Road Admin',
      email: 'stationadmin@cms.com',
      phone: '+917777777777',
      passwordHash: adminPasswordHash,
      role: Role.CAMPUS_ADMIN,
      campus: 'Station Road Campus',
    },
  });

  const parentUser = await prisma.user.create({
    data: {
      name: 'Rahul Sharma (Parent)',
      email: 'parent@cms.com',
      phone: '+919876543210',
      passwordHash: parentPasswordHash,
      role: Role.PARENT,
    },
  });

  const studentUser = await prisma.user.create({
    data: {
      name: 'Aarav Sharma (Student)',
      email: 'student@cms.com',
      phone: '+919123456789',
      passwordHash: studentPasswordHash,
      role: Role.STUDENT,
      campus: 'Gomti Nagar Campus',
    },
  });

  // 3. Create Student Profiles for Parent
  await prisma.studentProfile.create({
    data: {
      parentId: parentUser.id,
      name: 'Aarav Sharma',
      rollNo: 'CMS-2026-0045',
      class: 'Class 7',
      campus: 'Gomti Nagar Campus',
    },
  });

  await prisma.studentProfile.create({
    data: {
      parentId: parentUser.id,
      name: 'Ananya Sharma',
      rollNo: 'CMS-2026-0899',
      class: 'Class 3',
      campus: 'Gomti Nagar Campus',
    },
  });

  // 4. Create Categories
  const categoryUniforms = await prisma.category.create({
    data: { name: 'Uniform', slug: 'uniform' },
  });
  const categoryBags = await prisma.category.create({
    data: { name: 'Bags', slug: 'bags' },
  });
  const categoryBottles = await prisma.category.create({
    data: { name: 'Bottles', slug: 'bottles' },
  });
  const categoryStationery = await prisma.category.create({
    data: { name: 'Stationery', slug: 'stationery' },
  });
  const categoryShoes = await prisma.category.create({
    data: { name: 'Shoes', slug: 'shoes' },
  });
  const categoryBooks = await prisma.category.create({
    data: { name: 'Books', slug: 'books' },
  });

  // 5. Create Products
  const productsData = [
    // --- Uniforms Girls ---
    {
      title: 'CMS Nursery/KG Girl Summer Set',
      description: 'Official light blue summer dress for Nursery and KG girls. Soft cotton material, easy-wash.',
      price: 1349,
      imageUrls: ['/images/uniforms/nursery_girl_summer.png'],
      stock: 120,
      SKU: 'UNI-G-SUM-NUR-XS',
      size: 'XS',
      gender: Gender.GIRL,
      classRange: 'Nursery',
      categoryId: categoryUniforms.id,
    },
    {
      title: 'CMS Class 1st-5th Girl Summer Set',
      description: 'Official white shirt with tie, and navy blue pleated skirt summer set for primary school girls.',
      price: 1349,
      imageUrls: ['/images/uniforms/class1_5_girl_summer.png'],
      stock: 150,
      SKU: 'UNI-G-SUM-1_5-S',
      size: 'S',
      gender: Gender.GIRL,
      classRange: 'Class 1-5',
      categoryId: categoryUniforms.id,
    },
    {
      title: 'CMS Class 6th-12th Girl Summer Set',
      description: 'Official white short-sleeve shirt with dark blue tie and navy blue skirt summer set for middle and senior school girls.',
      price: 1599,
      imageUrls: ['/images/uniforms/class6_12_girl_summer.png'],
      stock: 200,
      SKU: 'UNI-G-SUM-6_12-M',
      size: 'M',
      gender: Gender.GIRL,
      classRange: 'Class 6-12',
      categoryId: categoryUniforms.id,
    },
    {
      title: 'CMS Class 1st-5th Girl Winter Set',
      description: 'Official navy blue sweater/cardigan with white shirt and winter skirt set for primary girls.',
      price: 1899,
      imageUrls: ['/images/uniforms/class1_5_girl_winter.png'],
      stock: 90,
      SKU: 'UNI-G-WIN-1_5-S',
      size: 'S',
      gender: Gender.GIRL,
      classRange: 'Class 1-5',
      categoryId: categoryUniforms.id,
    },
    {
      title: 'CMS Class 6th-12th Girl Winter Set',
      description: 'Official dark blue blazer, white shirt, navy blue tie and winter woolen skirt set for senior girls.',
      price: 2499,
      imageUrls: ['/images/uniforms/class6_12_girl_winter.png'],
      stock: 110,
      SKU: 'UNI-G-WIN-6_12-L',
      size: 'L',
      gender: Gender.GIRL,
      classRange: 'Class 6-12',
      categoryId: categoryUniforms.id,
    },

    // --- Uniforms Boys ---
    {
      title: 'CMS Nursery/KG Boy Summer Set',
      description: 'Official light blue summer shirt and navy blue shorts for Nursery and KG boys.',
      price: 1299,
      imageUrls: ['/images/uniforms/nursery_boy_summer.png'],
      stock: 130,
      SKU: 'UNI-B-SUM-NUR-XS',
      size: 'XS',
      gender: Gender.BOY,
      classRange: 'Nursery',
      categoryId: categoryUniforms.id,
    },
    {
      title: 'CMS Class 1st-5th Boy Summer Set',
      description: 'Official white shirt, navy blue shorts, belt and tie set for primary boys.',
      price: 1399,
      imageUrls: ['/images/uniforms/class1_5_boy_summer.png'],
      stock: 160,
      SKU: 'UNI-B-SUM-1_5-S',
      size: 'S',
      gender: Gender.BOY,
      classRange: 'Class 1-5',
      categoryId: categoryUniforms.id,
    },
    {
      title: 'CMS Class 6th-12th Boy Summer Set',
      description: 'Official short-sleeve white shirt, navy blue trousers, belt and tie set for senior boys.',
      price: 1699,
      imageUrls: ['/images/uniforms/class6_12_boy_summer.png'],
      stock: 180,
      SKU: 'UNI-B-SUM-6_12-M',
      size: 'M',
      gender: Gender.BOY,
      classRange: 'Class 6-12',
      categoryId: categoryUniforms.id,
    },
    {
      title: 'CMS Class 6th-12th Boy Winter Set',
      description: 'Official CMS dark blue blazer, white shirt, woolen trousers, belt and tie winter set for senior boys.',
      price: 2699,
      imageUrls: ['/images/uniforms/class6_12_boy_winter.png'],
      stock: 100,
      SKU: 'UNI-B-WIN-6_12-L',
      size: 'L',
      gender: Gender.BOY,
      classRange: 'Class 6-12',
      categoryId: categoryUniforms.id,
    },

    // --- Sports Uniforms ---
    {
      title: 'CMS Sports Uniform (Girls)',
      description: 'Comfortable light blue and dark blue sports t-shirt and skirt set with CMS gold stripes.',
      price: 1349,
      imageUrls: ['/images/uniforms/sports_girl.png'],
      stock: 80,
      SKU: 'UNI-G-SPT-M',
      size: 'M',
      gender: Gender.GIRL,
      classRange: 'Class 1-12',
      categoryId: categoryUniforms.id,
    },
    {
      title: 'CMS Sports Uniform (Boys)',
      description: 'Premium sports polo and track pants set for physical education and events.',
      price: 1399,
      imageUrls: ['/images/uniforms/sports_boy.png'],
      stock: 90,
      SKU: 'UNI-B-SPT-L',
      size: 'L',
      gender: Gender.BOY,
      classRange: 'Class 1-12',
      categoryId: categoryUniforms.id,
    },

    // --- Bags ---
    {
      title: 'CMS Premium Backpack (Medium)',
      description: 'Ergonomic school bag featuring double compartments, heavy zippers, water bottle mesh holder and official CMS logo print.',
      price: 1299,
      imageUrls: ['/images/bags/backpacks.png'],
      stock: 300,
      SKU: 'BAG-MED-BLUE',
      size: 'M',
      gender: Gender.UNISEX,
      categoryId: categoryBags.id,
    },
    {
      title: 'CMS Premium Backpack (Large)',
      description: 'Extra spacious secondary school bag with padded back straps, laptop sleeve and reflective safety strips.',
      price: 1599,
      imageUrls: ['/images/bags/backpacks.png'],
      stock: 250,
      SKU: 'BAG-LRG-BLUE',
      size: 'L',
      gender: Gender.UNISEX,
      categoryId: categoryBags.id,
    },

    // --- Bottles ---
    {
      title: 'CMS Insulated Water Bottle (750ml)',
      description: 'Double-walled stainless steel water bottle in CMS Blue. Keeps liquids cold for 24 hours and hot for 12 hours.',
      price: 699,
      imageUrls: ['/images/bottles/bottle_750.png'],
      stock: 400,
      SKU: 'BTL-SS-750',
      size: '750ml',
      gender: Gender.UNISEX,
      categoryId: categoryBottles.id,
    },

    // --- Stationery ---
    {
      title: 'CMS Complete Stationery Kit',
      description: 'All-in-one stationery set including 12 graphite pencils, premium blue/black gel pens, geometry scale set, eraser, sharpener and a CMS branded canvas pencil case.',
      price: 499,
      imageUrls: ['/images/stationery/kit.png'],
      stock: 500,
      SKU: 'STA-KIT-ALL',
      size: 'One Size',
      gender: Gender.UNISEX,
      categoryId: categoryStationery.id,
    },
    {
      title: 'CMS Art & Craft Supplies',
      description: 'Includes oil pastels, sketch pens, water color set, drawing book, scissors (rounded safety tips) and craft paper packet.',
      price: 349,
      imageUrls: ['/images/stationery/art_supplies.png'],
      stock: 220,
      SKU: 'STA-ART-CRAFT',
      size: 'One Size',
      gender: Gender.UNISEX,
      categoryId: categoryStationery.id,
    },
    {
      title: 'CMS Notebook & Journal Set',
      description: 'Set of 6 high-quality, single-line ruled notebooks (120 pages each) with gold foil CMS crest on cover.',
      price: 299,
      imageUrls: ['/images/stationery/notebooks.png'],
      stock: 600,
      SKU: 'STA-NBOOK-SET',
      size: 'A4',
      gender: Gender.UNISEX,
      categoryId: categoryStationery.id,
    },

    // --- Shoes ---
    {
      title: 'CMS Velcro School Shoes',
      description: 'Durable black leather shoes with velcro straps. Cushioned insoles, perfect for primary students.',
      price: 899,
      imageUrls: ['/images/shoes/velcro_shoes.png'],
      stock: 150,
      SKU: 'SHOE-VEL-6',
      size: '6',
      gender: Gender.UNISEX,
      classRange: 'Class 1-5',
      categoryId: categoryShoes.id,
    },
    {
      title: 'CMS Lace-Up School Shoes',
      description: 'Official black leather school shoes with lace-up bindings. Tough rubber outsole for senior student activity.',
      price: 1099,
      imageUrls: ['/images/shoes/lace_shoes.png'],
      stock: 140,
      SKU: 'SHOE-LAC-8',
      size: '8',
      gender: Gender.UNISEX,
      classRange: 'Class 6-12',
      categoryId: categoryShoes.id,
    },
  ];

  for (const product of productsData) {
    const { imageUrls, ...rest } = product;
    await prisma.product.create({
      data: {
        ...rest,
        imageUrls: imageUrls.join(','),
      },
    });
  }

  // 6. Create inventory adjustment logs for existing stock
  const createdProducts = await prisma.product.findMany();
  for (const prod of createdProducts) {
    await prisma.inventoryLog.create({
      data: {
        productId: prod.id,
        campus: 'Gomti Nagar Campus',
        quantityChanged: prod.stock,
        type: 'RESTOCK',
        adminId: superAdmin.id,
      },
    });
  }

  // 7. Create Coupon Code
  await prisma.coupon.create({
    data: {
      code: 'CMSWELCOME',
      discountType: 'PERCENTAGE',
      value: 10,
      expiryDate: new Date('2027-12-31T23:59:59Z'),
      minOrderAmount: 1000,
      isActive: true,
    },
  });

  // 8. Create Review
  if (createdProducts.length > 0) {
    await prisma.review.create({
      data: {
        userId: studentUser.id,
        productId: createdProducts[0].id,
        rating: 5,
        comment: 'Fitting is excellent. Soft material and doesn’t shrink after wash!',
      },
    });
  }

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
