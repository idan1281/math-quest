const LongPractice = (() => {
  const fixtures = {
    mul2: [[24,12],[32,13],[43,21],[36,14],[27,23],[46,12],[62,15],[54,23],[31,24],[48,16]],
    mul3: [[124,13],[216,12],[132,21],[207,14],[315,23],[148,16],[231,24],[352,13],[426,22],[172,35]],
    mulZero: [[34,20],[205,13],[43,30],[306,12],[108,25],[28,40],[204,21],[302,16],[104,32],[250,14]],
    mulStory: [[23,12],[28,15],[36,24],[45,18],[112,16],[124,22],[35,32],[128,14],[27,26],[213,15]],
    div1: [[648,3],[844,4],[735,5],[924,7],[816,6],[762,3],[864,8],[945,9],[624,6],[896,7]],
    div2: [[728,28],[672,24],[765,17],[816,24],[735,21],[936,24],[875,25],[693,21],[624,26],[852,12]],
    divZero: [[816,8],[609,3],[505,5],[824,8],[936,9],[828,4],[612,6],[428,4],[630,7],[848,8]],
    divStory: [[753,24],[682,21],[586,18],[917,24],[463,15],[817,23],[746,25],[965,28],[873,26],[642,19]]
  };

  const math = expression => `<bdi dir="ltr">${expression}</bdi>`;

  function multiply([left, right], story, market) {
    const answer = left * right;
    const prompt = story
      ? `${market ? 'בדוכן' : 'במחסן הממלכה'} יש ${math(right)} ארגזים ובכל ארגז ${math(left)} פריטים. כמה פריטים יש בסך הכול?`
      : `חשבי במאונך ${math(`${left} × ${right}`)}.`;
    const digits = [...String(right)].reverse().map(Number);
    const partials = digits.map((digit, place) => left * digit * 10 ** place);
    const steps = digits.map((digit, place) => [
      place === 0 ? 'כופלים את המספר העליון בספרת היחידות של המספר התחתון.'
        : 'כופלים בספרת העשרות. היא מייצגת עשרות, ולכן רושמים את התוצאה בשורת העשרות, עם אפס ביחידות.',
      `${left} × ${digit * 10 ** place} = ${partials[place]}`
    ]);
    steps.push(['מחברים את תוצאות הביניים כדי לקבל את המכפלה.', `${partials.join(' + ')} = ${answer}`]);
    return { prompt, answer, unit:'', hint:'התחילי בספרת היחידות של הגורם התחתון. אחר כך עברי לעשרות.', steps,
      method:[['אפשר לפרק את הגורם התחתון לעשרות וליחידות, לכפול בכל חלק ולחבר.', `${left} × (${right - right % 10} + ${right % 10}) = ${answer}`]],
      diagram:{kind:'mul',left,right,answer,partials} };
  }

  function divide([dividend, divisor], story, market) {
    const digits = [...String(dividend)].map(Number);
    const quotient = Math.floor(dividend / divisor);
    const answer = story ? dividend % divisor : quotient;
    const prompt = story
      ? `${market ? 'בדוכן' : 'בממלכה'} אורזים ${math(dividend)} פריטים בארגזים של ${math(divisor)} פריטים בכל ארגז. כמה פריטים יישארו מחוץ לארגזים המלאים?`
      : `חשבי בחילוק ארוך ${math(`${dividend} ÷ ${divisor}`)}.`;
    const steps = [], frames = [];
    const rows = [], output = Array(digits.length).fill(' ');
    const prefix = `${divisor} ⟌ `;
    const line = (value, end, sign = ' ') => {
      const string = String(value);
      return ' '.repeat(prefix.length + end + 1 - string.length - 1) + sign + string;
    };
    const add = (caption, expression) => {
      steps.push([caption, expression]);
      frames.push([' '.repeat(prefix.length) + output.join(''), prefix + dividend, ...rows].join('\n'));
    };
    let remainder = 0, started = false;
    digits.forEach((digit, place) => {
      const previous = remainder;
      const partial = previous * 10 + digit;
      if (!started && partial < divisor) {
        remainder = partial;
        add(`${partial} קטן מ־${divisor}. מצרפים את הספרה הבאה.`, `${partial} < ${divisor}`);
        return;
      }
      if (started) {
        rows.push(line(partial, place));
        add(`מורידים את הספרה ${digit} ליד השארית ומקבלים ${partial}.`, `${previous} × 10 + ${digit} = ${partial}`);
      }
      started = true;
      const q = Math.floor(partial / divisor);
      output[place] = q;
      add(q ? `המחלק נכנס ${q} פעמים. כותבים ${q} במנה.` : 'המחלק אינו נכנס. כותבים 0 במקום הזה במנה.', `${partial} ÷ ${divisor} → ${q}`);
      const product = q * divisor;
      rows.push(line(product, place));
      add(`כופלים את ספרת המנה ${q} במחלק ${divisor}.`, `${q} × ${divisor} = ${product}`);
      remainder = partial - product;
      rows[rows.length - 1] = line(product, place, '−');
      rows.push(line(remainder, place));
      add(`מחסרים את המכפלה. השארית בשלב הזה היא ${remainder}.`, `${partial} − ${product} = ${remainder}`);
    });
    const check = `${divisor} × ${quotient} + ${remainder} = ${dividend}`;
    add(story ? `מילאנו ${quotient} ארגזים. מחוץ להם נשארו ${remainder} פריטים.` : `המנה היא ${quotient} והשארית היא ${remainder}.`, check);
    return { prompt, answer, unit:'', hint:story ? 'חלקי למספר הארגזים המלאים. בשאלה הזו מחפשים כמה נשאר לאחר החלוקה.' : 'התחילי משמאל. בכל ספרה מחלקים, כופלים, מחסרים ומורידים את הספרה הבאה.', steps,
      method:[['בדיקה בכפל. כופלים את המחלק במנה, מוסיפים את השארית ומקבלים את המספר שחילקנו.', check]], diagram:{kind:'div',frames,divisor} };
  }

  function bank(theme, key, offset = 0) {
    const values = fixtures[key];
    const factory = key.startsWith('mul') ? multiply : divide;
    return Array.from({ length:5 }, (_, index) => factory(values[(offset + index) % values.length], key.endsWith('Story'), theme === 'market'));
  }

  function diagram(question, step) {
    const model = question.diagram;
    let board;
    if (model.kind === 'div') board = model.frames[step];
    else {
      const { left, right, answer, partials } = model;
      const width = String(answer).length + 2;
      const aligned = value => String(value).padStart(width);
      const lines = [aligned(left), aligned(`× ${right}`), '─'.repeat(width), ...partials.slice(0,step + 1).map(aligned)];
      if (step === partials.length) lines.push('─'.repeat(width), aligned(answer));
      board = lines.join('\n');
    }
    return `<pre class="long-diagram" dir="ltr" aria-hidden="true">${board}</pre>`;
  }

  return { bank, diagram };
})();
