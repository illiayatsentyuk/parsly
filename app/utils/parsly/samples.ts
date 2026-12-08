/** Example solution the teacher can insert with "Вставити приклад". */
export const SAMPLE_TASK = {
  title: "Знайти максимум у списку",
  description: "Розташуйте рядки так, щоб функція повертала найбільше число зі списку.",
  source: [
    "def find_max(numbers):",
    "    if not numbers:",
    "        return None",
    "    best = numbers[0]",
    "    for n in numbers[1:]:",
    "        if n > best:",
    "            best = n",
    "    return best",
  ].join("\n"),
};

/** Demo task offered to students without a camera: the sample above, encoded once. */
export const DEMO_TASK_QR_TEXT =
  'PARSLY:1:{"v":1,"t":"Знайти максимум у списку","d":"Розташуйте рядки так, щоб функція повертала найбільше число зі списку.","b":["    return best","        return None","    for n in numbers[1:]:","def find_max(numbers):","            best = n","    if not numbers:","        if n > best:","    best = numbers[0]"],"o":{"i":0,"w":1,"n":3},"s":"k7Qm2x","a":"QDX14OGD5D4z2yPw5FC8"}';
