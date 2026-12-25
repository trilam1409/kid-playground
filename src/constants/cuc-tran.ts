// Match the spoken text so edited prompts never play an outdated clip.
const clips = new Map<string, number>([
  ['Con kiếm cái vớ rồi đem qua cho ba mẹ nghen!', require('../../assets/cuc-tran/socks.mp3')],
  ['Mình đi kiếm cái muỗng để xúc cơm nha!', require('../../assets/cuc-tran/spoon.mp3')],
  ['Con kiếm trái banh rồi lăn qua cho ba mẹ nha!', require('../../assets/cuc-tran/ball.mp3')],
  ['Mình đi nhẹ nhẹ như mèo con nghen!', require('../../assets/cuc-tran/cat-walk.mp3')],
  ['Con đưa hai tay lên đầu làm tai thỏ coi!', require('../../assets/cuc-tran/rabbit-ears.mp3')],
  ['Con lại đây ôm ba mẹ một cái nè!', require('../../assets/cuc-tran/hug.mp3')],
  ['Mình làm voi con nha! Con đưa một tay ra làm cái vòi, đung đưa qua lại nè!', require('../../assets/cuc-tran/elephant.mp3')],
  ['Thỏ con ơi, con đưa hai tay lên đầu làm hai cái tai dài nghen!', require('../../assets/cuc-tran/rabbit.mp3')],
  ['Mình làm chim cánh cụt nha! Con đi lạch bạch từng bước nhỏ nè!', require('../../assets/cuc-tran/penguin.mp3')],
  ['Mèo con ơi, con đi thiệt nhẹ rồi kêu meo meo nha!', require('../../assets/cuc-tran/cat.mp3')],
  ['Chim non ơi, con dang hai tay ra rồi vỗ cánh với ba mẹ nè!', require('../../assets/cuc-tran/bird.mp3')],
  ['Tiếng gõ cửa nè!', require('../../assets/cuc-tran/knock.mp3')],
  ['Tiếng chuông xe đạp nè!', require('../../assets/cuc-tran/bell.mp3')],
  ['Tiếng đồng hồ tích tắc nè!', require('../../assets/cuc-tran/clock.mp3')],
  ['Tiếng nước nhỏ giọt nè!', require('../../assets/cuc-tran/drops.mp3')],
  ['Tiếng kèn xe hơi nè!', require('../../assets/cuc-tran/horn.mp3')],
]);

export function cucTran(text: string) {
  return clips.get(text.trim().normalize('NFC'));
}

export function answerPrompt(answer: string) {
  return answer.trim() + ' nè!';
}
