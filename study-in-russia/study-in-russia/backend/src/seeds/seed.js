require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const City = require('../models/City');
const University = require('../models/University');
const Document = require('../models/Document');
const Currency = require('../models/Currency');
const StudyInfo = require('../models/StudyInfo');

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/study_in_russia');
  console.log('Connected to MongoDB');

  // Clear existing
  await Promise.all([City.deleteMany(), University.deleteMany(), Document.deleteMany(), Currency.deleteMany(), StudyInfo.deleteMany()]);

  // Seed Cities
  const cities = await City.insertMany([
    {
      name: { ar: 'موسكو', en: 'Moscow', ru: 'Москва', hi: 'मास्को', tr: 'Moskova', es: 'Moscú', fr: 'Moscou', zh: '莫斯科', fa: 'مسکو' },
      nameTranslationStatus: 'manual',
      description: { ar: 'عاصمة روسيا ومركزها الثقافي والاقتصادي', en: 'The capital of Russia and its cultural and economic center', ru: 'Столица России', hi: 'रूस की राजधानी', tr: 'Rusya başkenti', es: 'La capital de Rusia', fr: 'La capitale de la Russie', zh: '俄罗斯首都', fa: 'پایتخت روسیه' },
      descriptionTranslationStatus: 'manual',
      climate: { ar: 'مناخ قاري رطب، شتاء بارد جداً وصيف دافئ', en: 'Humid continental climate, very cold winters and warm summers', ru: 'Влажный континентальный климат', hi: 'महाद्वीपीय जलवायु', tr: 'Kıta iklimi', es: 'Clima continental húmedo', fr: 'Climat continental humide', zh: '大陆性气候', fa: 'آب‌وهوای قاره‌ای' },
      climateTranslationStatus: 'manual',
      arabCommunity: { ar: 'يوجد جالية عربية ومصرية كبيرة في موسكو', en: 'Large Arab and Egyptian community in Moscow', ru: 'Большая арабская община', hi: 'बड़े अरब समुदाय', tr: 'Büyük Arap topluluğu', es: 'Gran comunidad árabe', fr: 'Grande communauté arabe', zh: '大型阿拉伯社区', fa: 'جامعه بزرگ عربی' },
      arabCommunityTranslationStatus: 'manual',
      livingCosts: {
        accommodation: { amount: 300, currency: 'USD' },
        food: { amount: 200, currency: 'USD' },
        transportation: { amount: 50, currency: 'USD' },
        total: { amount: 600, currency: 'USD' }
      }
    },
    {
      name: { ar: 'سانت بطرسبورغ', en: 'Saint Petersburg', ru: 'Санкт-Петербург', hi: 'सेंट पीटर्सबर्ग', tr: 'Saint Petersburg', es: 'San Petersburgo', fr: 'Saint-Pétersbourg', zh: '圣彼得堡', fa: 'سن پترزبورگ' },
      nameTranslationStatus: 'manual',
      description: { ar: 'المدينة الثقافية الثانية في روسيا، تُعرف بمتاحفها وقصورها', en: 'Russia\'s cultural capital, known for museums and palaces', ru: 'Культурная столица России', hi: 'रूस की सांस्कृतिक राजधानी', tr: 'Rusya\'nın kültür başkenti', es: 'La capital cultural de Rusia', fr: 'La capitale culturelle de la Russie', zh: '俄罗斯文化之都', fa: 'پایتخت فرهنگی روسیه' },
      descriptionTranslationStatus: 'manual',
      climate: { ar: 'مناخ رطب، شتاء بارد وليالي بيضاء صيفاً', en: 'Humid climate, cold winters and white nights in summer', ru: 'Влажный климат, белые ночи', hi: 'आर्द्र जलवायु', tr: 'Nemli iklim', es: 'Clima húmedo', fr: 'Climat humide', zh: '潮湿气候', fa: 'آب‌وهوای مرطوب' },
      climateTranslationStatus: 'manual',
      arabCommunity: { ar: 'جالية عربية متوسطة الحجم', en: 'Medium-sized Arab community', ru: 'Средняя арабская община', hi: 'मध्यम अरब समुदाय', tr: 'Orta ölçekli Arap topluluğu', es: 'Comunidad árabe mediana', fr: 'Communauté arabe de taille moyenne', zh: '中型阿拉伯社区', fa: 'جامعه عربی متوسط' },
      arabCommunityTranslationStatus: 'manual',
      livingCosts: {
        accommodation: { amount: 250, currency: 'USD' },
        food: { amount: 180, currency: 'USD' },
        transportation: { amount: 40, currency: 'USD' },
        total: { amount: 500, currency: 'USD' }
      }
    },
    {
      name: { ar: 'قازان', en: 'Kazan', ru: 'Казань', hi: 'कज़ान', tr: 'Kazan', es: 'Kazán', fr: 'Kazan', zh: '喀山', fa: 'قازان' },
      nameTranslationStatus: 'manual',
      description: { ar: 'عاصمة تتارستان، مدينة متعددة الثقافات تجمع بين الثقافة الروسية والإسلامية', en: 'Capital of Tatarstan, multicultural city blending Russian and Islamic cultures', ru: 'Столица Татарстана', hi: 'तातारस्तान की राजधानी', tr: 'Tataristan başkenti', es: 'Capital de Tartaristán', fr: 'Capitale du Tatarstan', zh: '鞑靼斯坦首都', fa: 'پایتخت تاتارستان' },
      descriptionTranslationStatus: 'manual',
      climate: { ar: 'مناخ قاري مع شتاء بارد وصيف دافئ', en: 'Continental climate with cold winters and warm summers', ru: 'Континентальный климат', hi: 'महाद्वीपीय जलवायु', tr: 'Kıta iklimi', es: 'Clima continental', fr: 'Climat continental', zh: '大陆气候', fa: 'آب‌وهوای قاره‌ای' },
      climateTranslationStatus: 'manual',
      arabCommunity: { ar: 'جالية مسلمة كبيرة وعدد من الطلاب العرب', en: 'Large Muslim community and Arab students', ru: 'Большая мусульманская община', hi: 'बड़ा मुस्लिम समुदाय', tr: 'Büyük Müslüman toplumu', es: 'Gran comunidad musulmana', fr: 'Grande communauté musulmane', zh: '大型穆斯林社区', fa: 'جامعه بزرگ مسلمان' },
      arabCommunityTranslationStatus: 'manual',
      livingCosts: {
        accommodation: { amount: 200, currency: 'USD' },
        food: { amount: 150, currency: 'USD' },
        transportation: { amount: 30, currency: 'USD' },
        total: { amount: 400, currency: 'USD' }
      }
    }
  ]);

  console.log(`✅ Seeded ${cities.length} cities`);

  // Seed Universities
  const universities = await University.insertMany([
    {
      name: { ar: 'جامعة موسكو الحكومية', en: 'Moscow State University', ru: 'Московский государственный университет', hi: 'मॉस्को स्टेट यूनिवर्सिटी', tr: 'Moskova Devlet Üniversitesi', es: 'Universidad Estatal de Moscú', fr: 'Université d\'État de Moscou', zh: '莫斯科国立大学', fa: 'دانشگاه دولتی مسکو' },
      nameTranslationStatus: 'manual',
      description: { ar: 'أعرق الجامعات الروسية وأكثرها تميزاً، تأسست عام 1755', en: 'The most prestigious Russian university, founded in 1755', ru: 'Старейший и престижнейший университет России', hi: 'रूस का सबसे प्रतिष्ठित विश्वविद्यालय', tr: 'Rusya\'nın en prestijli üniversitesi', es: 'La universidad más prestigiosa de Rusia', fr: "L'université la plus prestigieuse de Russie", zh: '俄罗斯最著名大学', fa: 'معتبرترین دانشگاه روسیه' },
      descriptionTranslationStatus: 'manual',
      city: cities[0]._id,
      ranking: 1,
      website: 'https://www.msu.ru',
      isFeatured: true,
      housingAvailable: true,
      housingCost: 150,
      specializations: [
        { name: { ar: 'طب بشري', en: 'Medicine', ru: 'Медицина', hi: 'चिकित्सा', tr: 'Tıp', es: 'Medicina', fr: 'Médecine', zh: '医学', fa: 'پزشکی' }, annualTuition: 8000, currency: 'USD', duration: '6 years', degree: 'bachelor' },
        { name: { ar: 'هندسة حاسبات', en: 'Computer Engineering', ru: 'Компьютерная инженерия', hi: 'कंप्यूटर इंजीनियरिंग', tr: 'Bilgisayar Mühendisliği', es: 'Ingeniería Informática', fr: 'Génie Informatique', zh: '计算机工程', fa: 'مهندسی کامپیوتر' }, annualTuition: 5000, currency: 'USD', duration: '4 years', degree: 'bachelor' },
        { name: { ar: 'اقتصاد', en: 'Economics', ru: 'Экономика', hi: 'अर्थशास्त्र', tr: 'Ekonomi', es: 'Economía', fr: 'Économie', zh: '经济学', fa: 'اقتصاد' }, annualTuition: 4500, currency: 'USD', duration: '4 years', degree: 'bachelor' },
        { name: { ar: 'علوم قانونية', en: 'Law', ru: 'Юриспруденция', hi: 'कानून', tr: 'Hukuk', es: 'Derecho', fr: 'Droit', zh: '法学', fa: 'حقوق' }, annualTuition: 4000, currency: 'USD', duration: '4 years', degree: 'bachelor' }
      ]
    },
    {
      name: { ar: 'جامعة سانت بطرسبورغ التقنية', en: 'St. Petersburg Polytechnic University', ru: 'Санкт-Петербургский политехнический университет', hi: 'सेंट पीटर्सबर्ग पॉलिटेक्निक विश्वविद्यालय', tr: 'Saint Petersburg Politeknik Üniversitesi', es: 'Universidad Politécnica de San Petersburgo', fr: 'Université polytechnique de Saint-Pétersbourg', zh: '圣彼得堡理工大学', fa: 'دانشگاه پلی‌تکنیک سن پترزبورگ' },
      nameTranslationStatus: 'manual',
      description: { ar: 'جامعة تقنية رائدة في روسيا متخصصة في الهندسة والتكنولوجيا', en: 'Leading technical university in Russia specializing in engineering and technology', ru: 'Ведущий технический университет России', hi: 'रूस का अग्रणी तकनीकी विश्वविद्यालय', tr: 'Rusya\'nın önde gelen teknik üniversitesi', es: 'Universidad técnica líder en Rusia', fr: 'Université technique de premier plan en Russie', zh: '俄罗斯领先理工大学', fa: 'دانشگاه فنی پیشرو روسیه' },
      descriptionTranslationStatus: 'manual',
      city: cities[1]._id,
      ranking: 3,
      isFeatured: true,
      housingAvailable: true,
      housingCost: 120,
      specializations: [
        { name: { ar: 'هندسة ميكانيكية', en: 'Mechanical Engineering', ru: 'Машиностроение', hi: 'मैकेनिकल इंजीनियरिंग', tr: 'Makine Mühendisliği', es: 'Ingeniería Mecánica', fr: 'Génie Mécanique', zh: '机械工程', fa: 'مهندسی مکانیک' }, annualTuition: 4200, currency: 'USD', duration: '4 years', degree: 'bachelor' },
        { name: { ar: 'هندسة كهربائية', en: 'Electrical Engineering', ru: 'Электротехника', hi: 'इलेक्ट्रिकल इंजीनियरिंग', tr: 'Elektrik Mühendisliği', es: 'Ingeniería Eléctrica', fr: 'Génie Électrique', zh: '电气工程', fa: 'مهندسی برق' }, annualTuition: 4200, currency: 'USD', duration: '4 years', degree: 'bachelor' }
      ]
    },
    {
      name: { ar: 'جامعة قازان الفيدرالية', en: 'Kazan Federal University', ru: 'Казанский федеральный университет', hi: 'कज़ान संघीय विश्वविद्यालय', tr: 'Kazan Federal Üniversitesi', es: 'Universidad Federal de Kazán', fr: 'Université fédérale de Kazan', zh: '喀山联邦大学', fa: 'دانشگاه فدرال قازان' },
      nameTranslationStatus: 'manual',
      description: { ar: 'إحدى أقدم الجامعات الروسية، تأسست عام 1804، وتتميز بتنوعها الثقافي', en: 'One of Russia\'s oldest universities, founded 1804, known for cultural diversity', ru: 'Один из старейших университетов России', hi: 'रूस के सबसे पुराने विश्वविद्यालयों में से एक', tr: 'Rusya\'nın en eski üniversitelerinden biri', es: 'Una de las universidades más antiguas de Rusia', fr: "L'une des plus anciennes universités de Russie", zh: '俄罗斯最古老的大学之一', fa: 'یکی از قدیمی‌ترین دانشگاه‌های روسیه' },
      descriptionTranslationStatus: 'manual',
      city: cities[2]._id,
      ranking: 5,
      isFeatured: false,
      housingAvailable: true,
      housingCost: 100,
      specializations: [
        { name: { ar: 'طب أسنان', en: 'Dentistry', ru: 'Стоматология', hi: 'दंत चिकित्सा', tr: 'Diş Hekimliği', es: 'Odontología', fr: 'Dentisterie', zh: '牙医学', fa: 'دندانپزشکی' }, annualTuition: 5500, currency: 'USD', duration: '5 years', degree: 'bachelor' },
        { name: { ar: 'تاريخ', en: 'History', ru: 'История', hi: 'इतिहास', tr: 'Tarih', es: 'Historia', fr: 'Histoire', zh: '历史学', fa: 'تاریخ' }, annualTuition: 3000, currency: 'USD', duration: '4 years', degree: 'bachelor' }
      ]
    }
  ]);

  console.log(`✅ Seeded ${universities.length} universities`);

  // Seed Required Documents
  await Document.insertMany([
    {
      name: { ar: 'جواز السفر', en: 'Passport', ru: 'Паспорт', hi: 'पासपोर्ट', tr: 'Pasaport', es: 'Pasaporte', fr: 'Passeport', zh: '护照', fa: 'پاسپورت' },
      nameTranslationStatus: 'manual',
      description: { ar: 'جواز سفر ساري المفعول لمدة لا تقل عن سنة', en: 'Valid passport with at least 1 year validity', ru: 'Действующий паспорт', hi: 'वैध पासपोर्ट', tr: 'Geçerli pasaport', es: 'Pasaporte válido', fr: 'Passeport valide', zh: '有效护照', fa: 'پاسپورت معتبر' },
      descriptionTranslationStatus: 'manual',
      degreeLevel: 'all', isRequired: true, order: 1
    },
    {
      name: { ar: 'شهادة الثانوية العامة', en: 'High School Certificate', ru: 'Аттестат о среднем образовании', hi: 'हाई स्कूल प्रमाणपत्र', tr: 'Lise Diploması', es: 'Certificado de Bachillerato', fr: 'Baccalauréat', zh: '高中毕业证书', fa: 'دیپلم دبیرستان' },
      nameTranslationStatus: 'manual',
      description: { ar: 'شهادة إتمام الدراسة الثانوية مع الدرجات', en: 'High school completion certificate with grades', ru: 'Аттестат с оценками', hi: 'ग्रेड के साथ प्रमाणपत्र', tr: 'Notlarla birlikte lise diploması', es: 'Certificado con notas', fr: 'Certificat avec notes', zh: '含成绩证书', fa: 'گواهی با نمرات' },
      descriptionTranslationStatus: 'manual',
      authenticationSteps: { ar: '1. التصديق من وزارة التعليم\n2. التصديق من وزارة الخارجية\n3. التصديق من السفارة الروسية', en: '1. Authentication from Ministry of Education\n2. Authentication from Ministry of Foreign Affairs\n3. Authentication from Russian Embassy', ru: '', hi: '', tr: '', es: '', fr: '', zh: '', fa: '' },
      authenticationStepsTranslationStatus: 'manual',
      degreeLevel: 'bachelor', isRequired: true, order: 2
    },
    {
      name: { ar: 'شهادة البكالوريوس', en: 'Bachelor\'s Degree', ru: 'Диплом бакалавра', hi: 'स्नातक डिग्री', tr: 'Lisans Derecesi', es: 'Licenciatura', fr: 'Licence', zh: '学士学位', fa: 'مدرک لیسانس' },
      nameTranslationStatus: 'manual',
      description: { ar: 'شهادة البكالوريوس مع كشف الدرجات', en: 'Bachelor\'s degree certificate with transcript', ru: 'Диплом с транскриптом', hi: 'ट्रांसक्रिप्ट के साथ डिग्री', tr: 'Transkriptli diploma', es: 'Diploma con expediente', fr: 'Diplôme avec relevé', zh: '含成绩单学位', fa: 'مدرک با کارنامه' },
      descriptionTranslationStatus: 'manual',
      degreeLevel: 'master', isRequired: true, order: 1
    }
  ]);

  console.log(`✅ Seeded documents`);

  // Seed Currency
  await Currency.create({ egpToRub: 2.5, usdToRub: 89.5 });
  console.log(`✅ Seeded currency rates`);

  // Seed Study Info
  await StudyInfo.create({
    overview: {
      ar: 'روسيا وجهة دراسية متميزة تجمع بين الجودة العلمية العالية وتكاليف المعيشة المناسبة. تضم أكثر من 700 جامعة معترف بها دولياً.',
      en: 'Russia is an outstanding study destination combining high academic quality with affordable living costs. It hosts over 700 internationally recognized universities.',
      ru: 'Россия — выдающееся место для учебы', hi: '', tr: '', es: '', fr: '', zh: '', fa: ''
    },
    overviewTranslationStatus: 'manual'
  });
  console.log(`✅ Seeded study info`);

  console.log('\n🎉 Database seeded successfully!');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
