const base = 'https://images.unsplash.com/'
const query = '?auto=format&fit=crop&w=1000&q=80'

export const samples = [
  {
    id: 'living-warm',
    title: 'صالة معيشة دافئة',
    spaceType: 'صالات',
    image: base + 'photo-1600210492486-724fe5c67fb0' + query,
    ratios: { primary: 60, secondary: 30, accent: 10 },
    colors: { primary: '#F2EFE8', secondary: '#A67C52', accent: '#35495E' },
    notes: [
      'المساحة الأوسع تمنح العين نفساً قبل أي تفصيل.',
      'الخامة الدافئة توازن برودة الجدران المحايدة.',
      'لمسة داكنة واحدة تكفي لتثبيت مركز الغرفة.'
    ]
  },
  {
    id: 'bedroom-calm',
    title: 'غرفة نوم هادئة',
    spaceType: 'غرف نوم',
    image: base + 'photo-1616594039964-ae9021a400a0' + query,
    ratios: { primary: 60, secondary: 30, accent: 10 },
    colors: { primary: '#EFEAE2', secondary: '#8C7A6B', accent: '#35495E' },
    notes: [
      'تدرّج منخفض التباين يهدّئ الإيقاع البصري.',
      'تجانس الملمس يربط السرير بالستائر دون تكلف.',
      'نقطة تركيز خفيفة تمنع تشتت الزوايا.'
    ]
  },
  {
    id: 'study-focus',
    title: 'زاوية عمل ومكتب',
    spaceType: 'مكاتب',
    image: base + 'photo-1518455027359-f3f8164ba6bd' + query,
    ratios: { primary: 60, secondary: 30, accent: 10 },
    colors: { primary: '#F5F2EB', secondary: '#6E7F8D', accent: '#A67C52' },
    notes: [
      'سطح مكتب فاتح يقلل إجهاد القراءة الطويلة.',
      'تدرج رمادي-أزرق يحافظ على صفاء الذهن.',
      'لمسة خشبية محدودة تكسر رتابة الأدوات.'
    ]
  }
]
