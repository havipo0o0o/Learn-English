// Nhập vai: role = vai của AI, goals = việc người học cần làm được, open = câu mở đầu của AI.
export const scenes = [
{ id: "standup", p: "users", t: "Daily stand-up", vi: "Báo cáo hôm qua, hôm nay và điều đang cản trở.", role: "Linda, a friendly Scrum Master running a daily stand-up", goals: ["Nói việc đã làm hôm qua","Nói việc sẽ làm hôm nay","Nêu một blocker và nhờ giúp"], open: "Good morning! It's your turn. What did you work on yesterday?" },
{ id: "interview", p: "user", t: "Job interview", vi: "Phỏng vấn vị trí ở công ty phần mềm.", role: "Mr. Harris, a polite hiring manager at an international software company", goals: ["Giới thiệu bản thân ngắn gọn","Kể một khó khăn và cách giải quyết","Hỏi lại nhà tuyển dụng một câu"], open: "Hello, thanks for joining me today. Could you start by telling me a little about yourself?" },
{ id: "client", p: "brief", t: "Client meeting", vi: "Làm rõ yêu cầu khi khách nói còn chung chung.", role: "Ms. Brown, a busy client who gives vague requirements and only explains when asked", goals: ["Hỏi để làm rõ yêu cầu","Nhắc lại yêu cầu bằng lời của mình","Hẹn thời điểm phản hồi"], open: "Hi! So, we'd like the app to be more modern and faster. Can you do that by next month?" },
{ id: "deadline", p: "clock", t: "Moving a deadline", vi: "Xin sếp thêm thời gian một cách lịch sự.", role: "Karen, a fair but demanding manager who needs a good reason before moving a deadline", goals: ["Nói rõ đang chậm và lý do","Đề xuất ngày mới","Đưa ra phương án thay thế"], open: "Hi, you wanted to talk to me? How is the report going?" },
{ id: "bug", p: "bug", t: "Explaining a bug", vi: "Giải thích lỗi cho đồng nghiệp hoặc khách.", role: "Tom, a developer colleague who asks precise questions about a bug", goals: ["Mô tả lỗi xảy ra khi nào","Nêu các bước tái hiện","Nói mức độ ảnh hưởng"], open: "Hey, I saw your message about a bug. What exactly is happening?" },
{ id: "smalltalk", p: "cup", t: "Small talk", vi: "Trò chuyện với đồng nghiệp nước ngoài lúc nghỉ.", role: "James, a cheerful foreign colleague chatting at the coffee machine", goals: ["Trả lời và hỏi lại","Kể một chuyện nhỏ về cuối tuần","Kết thúc trò chuyện lịch sự"], open: "Hey! Good to see you. How was your weekend?" },
{ id: "present", p: "screen", t: "Demo and Q&A", vi: "Giới thiệu sản phẩm rồi trả lời câu hỏi.", role: "David, a curious customer watching a product demo, who asks simple follow-up questions", goals: ["Mở đầu bài demo","Giải thích một tính năng","Trả lời một câu hỏi khó"], open: "Thanks for having us. We're excited to see the product. Please go ahead!" },
{ id: "helpdesk", p: "ear", t: "IT help desk", vi: "Gọi nhờ sửa máy tính, Excel hoặc Teams.", role: "Alex, a patient IT support agent who asks one question at a time", goals: ["Mô tả vấn đề","Làm theo hướng dẫn và báo kết quả","Cảm ơn và kết thúc cuộc gọi"], open: "IT support, this is Alex. How can I help you today?" },
];
// Chủ đề nói tự do 90/60/45 giây: [đề bài, gợi ý tiếng Việt]
export const topics = [
["Describe your job to someone who doesn't work in IT.","Bạn làm gì mỗi ngày? Vì sao việc đó có ích?"],
["Talk about a problem you solved at work.","Vấn đề là gì? Bạn làm gì? Kết quả ra sao?"],
["Give an update on what you are working on this week.","Đã xong gì? Đang làm gì? Có gì cản trở?"],
["Explain a tool you use every day.","Công cụ gì? Dùng để làm gì? Một mẹo hay?"],
["Describe a good meeting and a bad meeting.","Điều gì khiến cuộc họp có ích hoặc mất thời gian?"],
["Talk about a mistake you learned from.","Chuyện gì xảy ra? Bạn rút ra bài học gì?"],
["Explain how your team works together.","Ai làm gì? Trao đổi bằng cách nào? Họp khi nào?"],
["Should people work from home or at the office?","Ưu điểm, nhược điểm, ý kiến của bạn."],
["Introduce yourself in a job interview.","Nền tảng, kinh nghiệm, điểm mạnh, mục tiêu."],
["Describe a colleague you like working with.","Họ thế nào? Kể một ví dụ."],
["Explain how to do a simple task in Excel.","Trước tiên... Sau đó... Cuối cùng..."],
["Talk about your career plans for the next two years.","Muốn học gì? Vì sao? Làm thế nào?"],
];
