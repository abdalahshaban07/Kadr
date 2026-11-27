
export type Genre = 'action' | 'adventure' | 'animation' | 'comedy' | 'crime' | 'documentary' | 'drama' | 'family' | 'fantasy' | 'history' | 'horror' | 'music' | 'mystery' | 'romance' | 'scifi' | 'thriller' | 'war' | 'western' | 'reality' | 'kids' | 'news' | 'other';
export interface Film {
  id: string; title: { ar: string; en: string }; year: number; minutes: number; kind: 'film' | 'series';
  genres: Genre[]; rating: number; img: string; accent: string;
  logline: { ar: string; en: string }; cast: string[];
  backdrop?: string; score?: { text: string; src: string }; tmdb?: { type: 'movie' | 'tv'; id: number };
}
const F = (id: number, ar: string, en: string, year: number, minutes: number, kind: 'film' | 'series', genres: Genre[], rating: number, img: string, accent: string, la: string, le: string, cast: string[]): Film =>
  ({ id: String(id), title: { ar, en }, year, minutes, kind, genres, rating, img, accent, logline: { ar: la, en: le }, cast });

// All titles, plots and names are original sample content created for this portfolio piece.
export const films: Film[] = [
  F(1, 'كوكب الصمت', 'Planet of Silence', 2024, 128, 'film', ['scifi', 'drama'], 8.4, '', '#6aa7ff', 'مهندسة اتصالات توصل لكوكب مفيهوش صوت، وتكتشف إن الصمت له لغة.', 'A signals engineer lands on a world with no sound and learns that silence has a language.', ['Lina Farouk', 'Omar Hadi']),
  F(2, 'عوالم متوازية', 'Parallel Worlds', 2023, 112, 'film', ['scifi', 'adventure'], 7.9, '', '#b58cff', 'باب في أرشيف قديم بيفتح على ثلاث نسخ من نفس القاهرة.', 'A door in an old archive opens onto three versions of the same Cairo.', ['Karim Naguib', 'Mona Selim']),
  F(3, 'ليالي الدراما', 'Drama Nights', 2022, 104, 'film', ['drama'], 8.1, '', '#ff8a7a', 'مسرح صغير على وشك الإغلاق وليلة عرض أخيرة محدش عايزها تخلص.', 'A small theatre faces closure and one last show nobody wants to end.', ['Nour Eldin', 'Salma Rady']),
  F(4, 'رحلة المغامرة', 'The Long Adventure', 2025, 136, 'film', ['adventure', 'family'], 7.6, '', '#ffc861', 'ثلاثة أصحاب وخريطة قديمة وإجازة صيف مش هتتنسي.', 'Three friends, an old map and a summer they will not forget.', ['Youssef Amer', 'Dina Magdy']),
  F(5, 'خزانة الأسرار', 'Locker 17', 2024, 98, 'film', ['thriller'], 7.8, '', '#5fe0c0', 'خزانة في نادي رياضي قديم فيها مفتاح لقضية ما اتحلّتش.', 'A gym locker holds the key to a case nobody ever solved.', ['Hana Mostafa', 'Tarek Lotfy']),
  F(6, 'قوس النور', 'Arc of Light', 2021, 7 * 45, 'series', ['drama', 'family'], 8.6, '', '#ffd29a', 'مسلسل عن عيلة بتبني بيت من الأول، حلقة بعد حلقة.', 'A series about a family rebuilding a house, one episode at a time.', ['Aya Kassem', 'Ramy Fouad']),
  F(7, 'الجار الغريب', 'The Odd Neighbour', 2023, 95, 'film', ['comedy', 'family'], 7.2, '', '#9be564', 'جار جديد بيغيّر شكل العمارة كلها، ومعاه قطة مش عادية.', 'A new neighbour changes the whole building, along with a very unusual cat.', ['Mahmoud Ezz', 'Rana Sherif']),
  F(8, 'سباق الفجر', 'Race at Dawn', 2025, 118, 'film', ['adventure', 'thriller'], 7.7, '', '#ff6b9a', 'سباق عربيات قبل شروق الشمس، وكل لفة بتكشف سر.', 'A pre-dawn street race where every lap reveals a secret.', ['Adel Ward', 'Heba Gamal']),
  F(9, 'ذاكرة البحر', 'Memory of the Sea', 2022, 6 * 50, 'series', ['drama', 'thriller'], 8.2, '', '#58c4dd', 'صيّاد قديم بيفتكر حاجات مش حصلت، أو يمكن حصلت.', 'An old fisherman remembers things that never happened, or maybe did.', ['Sami Atef', 'Laila Hosny']),
  F(10, 'يوم عادي جدًا', 'A Very Ordinary Day', 2020, 90, 'film', ['comedy', 'drama'], 7.4, '', '#f4a261', 'كل حاجة ممكن تحصل في يوم واحد لو موظف نسي مفتاح المكتب.', 'Everything can happen in one day when an office worker forgets the keys.', ['Ziad Mansour', 'Farah Nabil']),
  F(11, 'نجوم صغيرة', 'Little Stars', 2024, 86, 'film', ['family', 'scifi'], 7.5, '', '#c9b6ff', 'طفلة بتبعت رسايل للنجوم، ونجمة ترد.', 'A girl sends letters to the stars and one star writes back.', ['Mariam Said', 'Hossam Raafat']),
  F(12, 'الأرشيف الأخير', 'The Last Archive', 2025, 8 * 44, 'series', ['thriller', 'scifi'], 8.8, '', '#7be0ff', 'أرشيفي بيكتشف إن كل ملف بيتغيّر بعد ما يقفله.', 'An archivist finds that every file changes after he closes it.', ['Wael Safwat', 'Nadia Helmy']),
];

export const genreLabels: Record<Genre | 'all', { ar: string; en: string }> = {
  all: { ar: 'الكل', en: 'All' }, action: { ar: 'أكشن', en: 'Action' }, adventure: { ar: 'مغامرة', en: 'Adventure' }, animation: { ar: 'رسوم متحركة', en: 'Animation' },
  comedy: { ar: 'كوميدي', en: 'Comedy' }, crime: { ar: 'جريمة', en: 'Crime' }, documentary: { ar: 'وثائقي', en: 'Documentary' }, drama: { ar: 'دراما', en: 'Drama' },
  family: { ar: 'عائلي', en: 'Family' }, fantasy: { ar: 'فانتازيا', en: 'Fantasy' }, history: { ar: 'تاريخي', en: 'History' }, horror: { ar: 'رعب', en: 'Horror' },
  music: { ar: 'موسيقى', en: 'Music' }, mystery: { ar: 'غموض', en: 'Mystery' }, romance: { ar: 'رومانسي', en: 'Romance' }, scifi: { ar: 'خيال علمي', en: 'Sci-fi' },
  thriller: { ar: 'تشويق', en: 'Thriller' }, war: { ar: 'حروب', en: 'War' }, western: { ar: 'ويسترن', en: 'Western' }, reality: { ar: 'واقعي وبرامج', en: 'Reality & talk' }, kids: { ar: 'أطفال (تصنيف TMDB)', en: 'Kids (TMDB tag)' }, news: { ar: 'أخبار', en: 'News' }, other: { ar: 'أخرى', en: 'Other' },
};
export const kindLabels = { all: { ar: 'أفلام ومسلسلات', en: 'Films & series' }, film: { ar: 'أفلام', en: 'Films' }, series: { ar: 'مسلسلات', en: 'Series' } };

export const dict = {
  ar: { brand: 'كادر', search: 'ابحث عن فيلم أو ممثل', myList: 'قائمتي', home: 'استكشف', addList: 'أضف لقائمتي', inList: 'في قائمتك', watched: 'شاهدته', unwatched: 'علّم كمُشاهَد',
    sort: 'الترتيب', byRating: 'الأعلى تقييمًا', byYear: 'الأحدث', byTitle: 'أبجديًا', min: 'دقيقة', episodes: 'مسلسل', film: 'فيلم', series: 'مسلسل', cast: 'البطولة',
    empty: 'مفيش نتائج', emptyList: 'قائمتك فاضية. أضف عناوين من الاستكشاف.', details: 'التفاصيل', close: 'إغلاق', similar: 'عناوين قريبة', myRating: 'تقييمك', 
    note: 'كادر للاستكشاف والمتابعة بس: مفيش بث هنا، والأفلام عناوين أصلية تجريبية.', featured: 'مميز', watchedCount: 'شاهدت', reset: 'امسح الفلاتر', storage: 'التخزين غير متاح، القائمة مش هتتحفظ',
    nowShowing: 'الآن في العرض', openBadge: 'بيانات حقيقية: TVmaze وStudio Ghibli (العناوين بالإنجليزية)', openNote: 'مسلسلات من TVmaze.com (CC BY-SA)، وأفلام من Studio Ghibli API. الصور لأصحابها. مفيش بث هنا.',
    demoBadge: 'كتالوج تجريبي (عناوين خيالية، مش بيانات حقيقية)', liveBadge: 'بيانات حقيقية من TMDB', loading: 'بنحمّل العناوين...', loadFailed: 'تعذّر تحميل الكتالوج. الكتالوج التجريبي ظاهر بدله.', trailer: 'شغّل التريلر', whereToWatch: 'مشاهدة قانونية', justwatch: 'بيانات المشاهدة من JustWatch', noProviders: 'مفيش مزوّدين متاحين في بلدك', searching: 'بنبحث...',
    signIn: 'سجّل دخول بجوجل', signOut: 'خروج', authFailed: 'تعذّر تسجيل الدخول. القائمة لسه محفوظة على جهازك.', syncError: 'المزامنة مش شغالة دلوقتي. تغييراتك على الجهاز بس.', synced: 'قائمتك متزامنة مع حسابك' },
  en: { brand: 'Kadr', search: 'Search a title or cast', myList: 'My list', home: 'Discover', addList: 'Add to my list', inList: 'In your list', watched: 'Watched', unwatched: 'Mark watched',
    sort: 'Sort', byRating: 'Top rated', byYear: 'Newest', byTitle: 'A to Z', min: 'min', episodes: 'episodes', film: 'Film', series: 'Series', cast: 'Starring',
    empty: 'No results', emptyList: 'Your list is empty. Add titles from Discover.', details: 'Details', close: 'Close', similar: 'More like this', myRating: 'Your rating',
    note: 'Kadr is for discovery and tracking only: nothing streams here, and every title is an original sample.', featured: 'Featured', watchedCount: 'Watched', reset: 'Clear filters', storage: 'Storage unavailable, your list will not persist',
    nowShowing: 'Now showing', openBadge: 'Real data: TVmaze and Studio Ghibli API', openNote: 'Series data from TVmaze.com (CC BY-SA); films from the Studio Ghibli API. Images belong to their owners. Nothing streams here.',
    demoBadge: 'Demo catalogue (fictional titles, not real data)', liveBadge: 'Live data from TMDB', loading: 'Loading titles...', loadFailed: 'Could not load the catalogue. Showing the demo catalogue instead.', trailer: 'Play trailer', whereToWatch: 'Where to watch', justwatch: 'Watch data by JustWatch', noProviders: 'No providers listed for your region', searching: 'Searching...',
    signIn: 'Sign in with Google', signOut: 'Sign out', authFailed: 'Sign-in failed. Your list is still saved on this device.', syncError: 'Sync is unavailable right now. Changes stay on this device.', synced: 'Your list is synced to your account' },
};

// Original language (TMDB original_language) and production country (TMDB origin_country) are separate axes.
// Labels say exactly what the provider field means: a language is not a nationality and a country is not a language.
export type OLang = 'ar' | 'tr' | 'ko' | 'hi' | 'ja' | 'es' | 'fr' | 'en';
export type OCountry = 'EG' | 'SA' | 'AE' | 'KW' | 'LB' | 'SY' | 'MA' | 'TR' | 'KR' | 'IN' | 'JP' | 'US' | 'GB' | 'FR' | 'ES';
export const langLabels: Record<OLang, { ar: string; en: string }> = {
  ar: { ar: 'العربية', en: 'Arabic' }, tr: { ar: 'التركية', en: 'Turkish' }, ko: { ar: 'الكورية', en: 'Korean' }, hi: { ar: 'الهندية', en: 'Hindi' },
  ja: { ar: 'اليابانية', en: 'Japanese' }, es: { ar: 'الإسبانية', en: 'Spanish' }, fr: { ar: 'الفرنسية', en: 'French' }, en: { ar: 'الإنجليزية', en: 'English' },
};
export const countryLabels: Record<OCountry, { ar: string; en: string }> = {
  EG: { ar: 'مصر', en: 'Egypt' }, SA: { ar: 'السعودية', en: 'Saudi Arabia' }, AE: { ar: 'الإمارات', en: 'UAE' }, KW: { ar: 'الكويت', en: 'Kuwait' }, LB: { ar: 'لبنان', en: 'Lebanon' },
  SY: { ar: 'سوريا', en: 'Syria' }, MA: { ar: 'المغرب', en: 'Morocco' }, TR: { ar: 'تركيا', en: 'Turkey' }, KR: { ar: 'كوريا الجنوبية', en: 'South Korea' }, IN: { ar: 'الهند', en: 'India' },
  JP: { ar: 'اليابان', en: 'Japan' }, US: { ar: 'أمريكا', en: 'United States' }, GB: { ar: 'بريطانيا', en: 'United Kingdom' }, FR: { ar: 'فرنسا', en: 'France' }, ES: { ar: 'إسبانيا', en: 'Spain' },
};
