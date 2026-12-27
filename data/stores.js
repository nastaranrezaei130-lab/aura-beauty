/* ============================================================================
   AURA Data — Verified Stockists & Sample Partner Directory
   نکته: فروشگاه‌های بین‌المللی (مثل Sephora و Cult Beauty) واقعی و رسمی هستند.
   کارت‌های دارای برچسب «نمونه قابل ویرایش» به‌عنوان قالب آماده قرار داده شده‌اند تا
   نام، آیدی اینستاگرام و لینک فروشگاه‌های مورد تایید خودتان را اینجا جایگزین کنید.
   ============================================================================ */

window.AURA_DATA = window.AURA_DATA || {};

window.AURA_DATA.stores = [
  {
    id: 'sephora-global',
    nameFa: 'سفورا (مرجع بین‌المللی)',
    nameEn: 'Sephora Global',
    type: 'global',
    typeFa: 'بین‌المللی رسمی',
    isSample: false,
    badgeFa: 'نماینده رسمی',
    regionFa: 'اروپا · آمریکا · خاورمیانه',
    shippingFa: 'ارسال بین‌المللی / خرید از شعب رسمی',
    handle: 'sephora.com',
    url: 'https://www.sephora.com',
    descFa: 'یکی از معتبرترین مقاصد جهانی برای دسترسی مستقیم به کالکشن‌های اصلی آرایشی، مراقبت پوست و عطرهای لوکس.',
    brandsCarried: ['dior-beauty', 'la-mer', 'charlotte-tilbury', 'kerastase']
  },
  {
    id: 'cult-beauty',
    nameFa: 'کالت بیوتی',
    nameEn: 'Cult Beauty',
    type: 'global',
    typeFa: 'آنلاین بین‌المللی',
    isSample: false,
    badgeFa: 'فروشگاه معتبر',
    regionFa: 'انگلستان و اروپا',
    shippingFa: 'ارسال هوایی به کشورهای منتخب',
    handle: 'cultbeauty.co.uk',
    url: 'https://www.cultbeauty.co.uk',
    descFa: 'پلتفرم منتخب بریتانیایی با تمرکز بر برندهای ترند، اسکین‌کرهای تخصصی و راهنمای دقیق اصالت و ترکیبات.',
    brandsCarried: ['dior-beauty', 'charlotte-tilbury', 'kerastase', 'aesop']
  },
  {
    id: 'space-nk',
    nameFa: 'اسپیس ان‌کی',
    nameEn: 'Space NK',
    type: 'global',
    typeFa: 'بوتیک بین‌المللی',
    isSample: false,
    badgeFa: 'نماینده رسمی',
    regionFa: 'بریتانیا و آمریکا',
    shippingFa: 'شعب حضوری و فروشگاه آنلاین',
    handle: 'spacenk.com',
    url: 'https://www.spacenk.com',
    descFa: 'مجموعه‌ی گزینش‌شده از برندهای لوکس و نیش در حوزه‌ی مراقبت پوست، عطرهای هنری و میکاپ ادیتوریال.',
    brandsCarried: ['la-mer', 'charlotte-tilbury', 'byredo', 'aesop']
  },
  {
    id: 'net-a-porter',
    nameFa: 'نت-ا-پورتر بیوتی',
    nameEn: 'Net-a-Porter Beauty',
    type: 'global',
    typeFa: 'ادیتوریال جهانی',
    isSample: false,
    badgeFa: 'نماینده رسمی',
    regionFa: 'سراسر جهان',
    shippingFa: 'بسته‌بندی لوکس و ارسال اکسپرس',
    handle: 'net-a-porter.com',
    url: 'https://www.net-a-porter.com',
    descFa: 'بخش زیبایی فروشگاه فشن لوکس نت-ا-پورتر؛ انتخابی شیک برای خرید کالکشن‌های محدود و برندهای اولترا لوکس.',
    brandsCarried: ['dior-beauty', 'la-mer', 'byredo', 'aesop']
  },
  {
    id: 'sample-maison-tehran',
    nameFa: 'بوتیک نمونه ۱ — مزون رز',
    nameEn: 'Editable Boutique Slot',
    type: 'boutique',
    typeFa: 'بوتیک حضوری',
    isSample: true,
    badgeFa: 'نمونه قابل ویرایش',
    regionFa: 'تهران (قابل تغییر به شهر شما)',
    shippingFa: 'خرید حضوری و پیک اختصاصی',
    handle: '@your_verified_boutique',
    url: '#suggest',
    descFa: 'این کارت یک جایگاه نمونه است. پس از بررسی و تایید اصالت، اطلاعات بوتیک حضوری مورد نظرتان را اینجا قرار می‌دهیم.',
    brandsCarried: ['dior-beauty', 'charlotte-tilbury', 'kerastase']
  },
  {
    id: 'sample-velvet-online',
    nameFa: 'آنلاین‌شاپ نمونه ۲ — ولوت باکس',
    nameEn: 'Editable Online Shop Slot',
    type: 'online',
    typeFa: 'فروشگاه آنلاین',
    isSample: true,
    badgeFa: 'نمونه قابل ویرایش',
    regionFa: 'ارسال سراسری ایران',
    shippingFa: 'تحویل ۳ تا ۵ روز کاری (نمونه)',
    handle: '@your_online_shop',
    url: '#suggest',
    descFa: 'جایگاه آماده برای معرفی آنلاین‌شاپ‌های تخصصی و خوش‌نام ایرانی همراه با ضمانت بچ‌کد و بسته‌بندی امن.',
    brandsCarried: ['dior-beauty', 'charlotte-tilbury', 'kerastase']
  },
  {
    id: 'sample-aura-boutique',
    nameFa: 'گالری نمونه ۳ — پالاس بیوتی',
    nameEn: 'Editable Luxury Slot',
    type: 'boutique',
    typeFa: 'بوتیک تخصصی',
    isSample: true,
    badgeFa: 'نمونه قابل ویرایش',
    regionFa: 'تهران / شیراز / اصفهان (نمونه)',
    shippingFa: 'مشاوره حضوری انتخاب محصول',
    handle: '@your_luxury_partner',
    url: '#suggest',
    descFa: 'مناسب برای معرفی بوتیک‌هایی که برندهای اولترا لوکس مانند لا مر و عطرهای نیش مانند بایردو را عرضه می‌کنند.',
    brandsCarried: ['la-mer', 'byredo']
  },
  {
    id: 'sample-scent-gallery',
    nameFa: 'گالری نمونه ۴ — خانه رایحه',
    nameEn: 'Editable Fragrance Slot',
    type: 'online',
    typeFa: 'تخصصی عطر و مراقبت',
    isSample: true,
    badgeFa: 'نمونه قابل ویرایش',
    regionFa: 'آنلاین · ارسال سراسری',
    shippingFa: 'امکان ثبت سفارش سایز اصلی و سمپل',
    handle: '@your_niche_gallery',
    url: '#suggest',
    descFa: 'قالبی آماده برای معرفی فروشگاه‌های تخصصی عطرهای نیش و برندهای مینیمال مراقبت بدن.',
    brandsCarried: ['byredo', 'aesop']
  }
];

window.AURA_DATA.guides = [
  {
    num: '01',
    titleFa: 'بررسی بچ‌کد (Batch Code) پیش از باز کردن پلمپ',
    bodyFa:
      'هر محصول اورجینال یک کد کوتاهِ حک‌شده روی جعبه و بدنه‌ی ظرف دارد. این دو کد باید دقیقاً یکسان باشند. از طریق سایت‌های معتبر بررسی بچ‌کد می‌توانید تاریخ تولید و تازگی محصول را کنترل کنید.'
  },
  {
    num: '02',
    titleFa: 'کیفیت چاپ، وزن ظرف و تقارن بسته‌بندی',
    bodyFa:
      'برندهای لوکس در جزئیات بی‌نقص هستند: فونت‌های بسیار تمیز بدون سایه‌افتادگی، شیشه‌های سنگین و شفاف، درپوش‌های مگنتی محکم و پلمپ تمیز. هرگونه لقی در درپوش یا اشتباه املایی نشانه‌ی هشدار است.'
  },
  {
    num: '03',
    titleFa: 'واقع‌بینی در قیمت و شفافیت فروشنده',
    bodyFa:
      'تخفیف‌های غیرمنطقی برای برندهای اولترا لوکس (مثل لا مر یا بایردو) معمولاً نشانه‌ی کالای غیراصل یا نزدیک به انقضاست. فروشنده‌ی معتبر همیشه از ارائه‌ی تصویر واقعی محصول و فاکتور خرید استقبال می‌کند.'
  },
  {
    num: '04',
    titleFa: 'معیار انتخاب فروشگاه‌ها در AURA چیست؟',
    bodyFa:
      'AURA مستقیماً فروشنده نیست و هدفش کمک به کشف امن‌تر است؛ معیارهای پیشنهادی ما برای درج هر فروشگاه شامل سابقه‌ی شفاف، رضایت مشتریان واقعی، سیاست بازگشت مشخص و ارائه‌ی اصالت قابل استعلام است.'
  }
];
