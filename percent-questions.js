const PercentPractice = (() => {
  const fixtures = {
    convert: [[25], [50], [10], [20], [75], [30], [35], [40], [15], [60]],
    rest: [[20], [25], [35], [60], [45], [15], [30, 25], [40, 20], [25, 10], [30, 15]],
    part: [[80, 25], [150, 10], [60, 50], [100, 30], [120, 20], [200, 35], [160, 25], [200, 15], [80, 75], [150, 40]],
    sale: [[80, 25], [60, 10], [50, 20], [70, 50], [120, 25], [200, 15], [150, 30], [160, 25], [90, 20], [100, 35]],
    whole: [[15, 25], [12, 20], [24, 50], [8, 10], [30, 75], [21, 30], [28, 40], [18, 15], [16, 20], [27, 30]],
    of: [[18, 72], [12, 60], [16, 32], [8, 80], [15, 20], [21, 70], [28, 70], [26, 200], [36, 120], [14, 40]],
    rise: [[50, 60], [40, 50], [60, 66], [80, 100], [30, 45], [120, 150], [150, 180], [200, 230], [60, 84], [100, 135]],
    fall: [[80, 60], [40, 36], [60, 48], [90, 45], [120, 90], [200, 150], [150, 105], [80, 48], [200, 170], [100, 65]]
  };

  const number = value => `<bdi dir="ltr">${value}</bdi>`;
  const pct = value => number(`${value}%`);
  const cash = value => number(`${value} ₪`);
  const fraction = (top, bottom) => `<bdi class="pct-fr" dir="ltr" role="math" aria-label="${top} חלקי ${bottom}"><span aria-hidden="true">${top}</span><span aria-hidden="true">${bottom}</span></bdi>`;
  const marketItems = ['סל פירות', 'מארז תבלינים', 'סל ירקות', 'מארז גבינות', 'סינר', 'ארגז תפוחים', 'כובע קש', 'עציץ', 'ספר מתכונים', 'מארז תה'];
  const kingdomItems = ['עששית', 'גלימת מסע', 'תרמיל', 'כלי עבודה', 'מפת דרכים', 'סל נצרים', 'פנס שמן', 'אוכף', 'שעון חול', 'תיבת עץ'];

  function divisor(a, b) {
    while (b) [a, b] = [b, a % b];
    return a;
  }

  function reduce(top, bottom) {
    const factor = divisor(top, bottom);
    return [top / factor, bottom / factor];
  }

  function make(prompt, answer, unit, hint, steps, method, percent) {
    return { prompt, answer, unit, hint, steps, method, percent };
  }

  function convert([percent], index, market) {
    const [top, bottom] = reduce(percent, 100);
    const decimal = percent / 100;
    const asDecimal = index % 2 === 1;
    const setting = market ? 'על שלט בדוכן רשום החלק' : 'בספר הממלכה רשום החלק';
    return make(`${setting} ${asDecimal ? number(decimal) : fraction(top, bottom)}. מהו החלק באחוזים?`, percent, '%',
      asDecimal ? 'אחוזים מציינים כמה חלקים יש מתוך 100. נסו לכתוב את המספר במאיות.' : 'הרחיבו את השבר כך שבמכנה יהיה 100.',
      [
        ['כותבים את החלק כשבר מתוך 100.', `${asDecimal ? decimal : `${top}/${bottom}`} = ${percent}/100`],
        ['המונה הוא מספר החלקים מתוך 100.', `${percent}/100 = ${percent}%`]
      ],
      [[asDecimal ? 'אפשר לזהות את אותו החלק גם בשבר פשוט.' : 'אפשר לעבור דרך מספר עשרוני.', `${top}/${bottom} = ${decimal} = ${percent}%`]], percent);
  }

  function rest([first, second], index, market) {
    const used = first + (second ?? 0);
    const answer = 100 - used;
    const items = market ? 'הסלים' : 'הפנסים';
    const firstUse = market ? 'כבר נמכרו' : 'כבר הוצבו בכיכר';
    const secondUse = market ? 'נשמרו להזמנות' : 'נשלחו לשער';
    const prompt = `${pct(first)} מכל ${items} ${firstUse}.${second ? ` עוד ${pct(second)} ${secondUse}.` : ''} כמה אחוזים ${market ? 'זמינים לקנייה' : 'נותרו במחסן'}?`;
    return make(prompt, answer, '%', 'כל הפריטים יחד הם 100%. מחסרים את האחוזים שכבר הוקצו.',
      [
        [second ? 'מחברים את שני החלקים שכבר הוקצו.' : 'כותבים את החלק שכבר הוקצה.', second ? `${first}% + ${second}% = ${used}%` : `${first}% = ${first}/100`],
        ['משלימים ל־100% כדי למצוא מה נשאר.', `100% − ${used}% = ${answer}%`]
      ],
      [['בודקים שהחלק שהוקצה והחלק שנשאר משלימים לשלם.', `${used}% + ${answer}% = 100%`]], answer);
  }

  function part([whole, percent], index, market) {
    const answer = whole * percent / 100;
    const [top, bottom] = reduce(percent, 100);
    const prompt = market
      ? `תקציב הקניות בדוכן הוא ${cash(whole)}. מקצים ${pct(percent)} לקניית ${marketItems[index]}. כמה שקלים הקצו?`
      : `הכינו ${number(whole)} פנסים בממלכה. ${pct(percent)} מהם נועדו לחגיגה בכיכר. כמה פנסים נועדו לחגיגה?`;
    return make(prompt, answer, market ? '₪' : '', 'כתבו את האחוז כשבר. חלקו את השלם לפי המכנה, ואז כפלו לפי המונה.',
      [
        ['הופכים את האחוז לשבר ומצמצמים.', `${percent}% = ${percent}/100 = ${top}/${bottom}`],
        ['מחלקים את הכמות השלמה לפי המכנה.', `${whole} ÷ ${bottom} = ${whole / bottom}`],
        ['כופלים במספר החלקים שבמונה.', `${whole / bottom} × ${top} = ${answer}`]
      ],
      [['אפשר לכפול את הכמות במספר העשרוני השווה לאחוז.', `${whole} × ${percent / 100} = ${answer}`]], percent);
  }

  function sale([original, percent], index, market) {
    const discount = original * percent / 100;
    const answer = original - discount;
    const item = market ? marketItems[index] : kingdomItems[index];
    return make(`המחיר של ${item} הוא ${cash(original)}. היום יש הנחה של ${pct(percent)}. מה המחיר אחרי ההנחה?`, answer, '₪',
      'מצאו כמה שקלים שווה ההנחה, ואז הפחיתו אותם מהמחיר המקורי.',
      [
        ['מחשבים כמה שקלים ההנחה שווה.', `${original} × ${percent}/100 = ${discount} ₪`],
        ['מחסרים את ההנחה מהמחיר המקורי.', `${original} − ${discount} = ${answer} ₪`]
      ],
      [
        ['מוצאים איזה אחוז מהמחיר עדיין משלמים.', `100% − ${percent}% = ${100 - percent}%`],
        ['מחשבים ישירות את המחיר לתשלום.', `${original} × ${100 - percent}/100 = ${answer} ₪`]
      ], percent);
  }

  function whole([amount, percent], index, market) {
    const answer = amount * 100 / percent;
    const [top, bottom] = reduce(percent, 100);
    const prompt = market
      ? `שילמתם מקדמה של ${cash(amount)} על ${marketItems[index]}. המקדמה היא ${pct(percent)} מהמחיר. מה המחיר המלא?`
      : `הדליקו ${number(amount)} פנסים, שהם ${pct(percent)} מכל פנסי החומה. כמה פנסים יש בסך הכול?`;
    return make(prompt, answer, market ? '₪' : '', 'האחוז הנתון מתאר את החלק שכבר ידוע. מצאו כמה שווה חלק אחד, ואז חשבו את כל החלקים.',
      [
        ['כותבים את האחוז כשבר מצומצם.', `${percent}% = ${top}/${bottom}`],
        [`${amount} שווים ל־${top} חלקים מתוך ${bottom}. מוצאים כמה שווה חלק אחד.`, `${amount} ÷ ${top} = ${amount / top}`],
        ['כופלים במספר החלקים שבשלם.', `${amount / top} × ${bottom} = ${answer}`]
      ],
      [['אפשר לחלק את הכמות הנתונה במספר העשרוני שמתאים לאחוז.', `${amount} ÷ ${percent / 100} = ${answer}`]], percent);
  }

  function of([amount, whole], index, market) {
    const answer = Math.round(amount * 100 / whole);
    const [top, bottom] = reduce(amount, whole);
    const things = market ? 'שקיות התה' : 'זרעי הפרחים';
    const selected = market ? 'נמכרו' : 'נבטו';
    return make(`מתוך ${number(whole)} ${things}, ${number(amount)} ${selected}. איזה אחוז מכל ${things} ${selected}?`, answer, '%',
      'כתבו את הכמות שבחרתם מעל הכמות כולה. האחוז הוא הייצוג של השבר הזה מתוך 100.',
      [
        ['כותבים את החלק מתוך השלם ומצמצמים.', `${amount}/${whole} = ${top}/${bottom}`],
        ['כותבים את אותו החלק מתוך 100.', `${top}/${bottom} = ${answer}/100 = ${answer}%`]
      ],
      [['אפשר גם לחלק את החלק בשלם ולכתוב את התוצאה באחוזים.', `${amount} ÷ ${whole} = ${answer / 100} = ${answer}%`]], answer);
  }

  function change([before, after], index, market) {
    const increasing = after > before;
    const difference = Math.abs(after - before);
    const answer = difference * 100 / before;
    const direction = increasing ? 'עלה' : 'ירד';
    const kind = increasing ? 'העלייה' : 'הירידה';
    const units = market ? cash : number;
    const subject = market ? `המחיר של ${marketItems[index]}` : 'מספר הפנסים הדולקים';
    const [top, bottom] = reduce(difference, before);
    return make(`${subject} ${direction} מ־${units(before)} ל־${units(after)}. מה אחוז ${kind}?`, answer, '%',
      'מצאו את ההפרש. משווים אותו לכמות שלפני השינוי, שהיא ה־100% שלנו.',
      [
        ['מוצאים את גודל השינוי.', `${Math.max(before, after)} − ${Math.min(before, after)} = ${difference}`],
        ['משווים את השינוי לכמות המקורית.', `${difference}/${before} = ${top}/${bottom}`],
        ['כותבים את החלק שהשתנה באחוזים.', `${top}/${bottom} = ${answer}/100 = ${answer}%`]
      ],
      [
        ['מוצאים איזה אחוז מהכמות המקורית מייצגת הכמות החדשה.', `${after} ÷ ${before} = ${Math.round(after * 100 / before)}%`],
        [`המרחק מ־100% הוא אחוז ${kind}.`, increasing ? `${100 + answer}% − 100% = ${answer}%` : `100% − ${100 - answer}% = ${answer}%`]
      ], answer);
  }

  const build = { convert, rest, part, sale, whole, of, rise: change, fall: change };

  function bank(theme, topic, offset = 0) {
    const options = fixtures[topic];
    return Array.from({ length: 5 }, (_, i) => {
      const index = (offset + i) % options.length;
      return build[topic](options[index], index, theme === 'market');
    });
  }

  return { bank };
})();
