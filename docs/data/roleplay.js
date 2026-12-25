// Nhập vai: role = vai của AI, goals = việc người học cần làm được, open = câu mở đầu của AI.
export const scenes = [
{ id: "standup", lv: "B1", p: "users", t: "Daily stand-up", vi: "Báo cáo hôm qua, hôm nay và điều đang cản trở.", role: "Linda, a friendly Scrum Master running a daily stand-up", goals: ["Nói việc đã làm hôm qua","Nói việc sẽ làm hôm nay","Nêu một blocker và nhờ giúp"], open: "Good morning! It's your turn. What did you work on yesterday?" },
{ id: "interview", lv: "B1", p: "user", t: "Job interview", vi: "Phỏng vấn vị trí ở công ty phần mềm.", role: "Mr. Harris, a polite hiring manager at an international software company", goals: ["Giới thiệu bản thân ngắn gọn","Kể một khó khăn và cách giải quyết","Hỏi lại nhà tuyển dụng một câu"], open: "Hello, thanks for joining me today. Could you start by telling me a little about yourself?" },
{ id: "client", lv: "B2", p: "brief", t: "Client meeting", vi: "Làm rõ yêu cầu khi khách nói còn chung chung.", role: "Ms. Brown, a busy client who gives vague requirements and only explains when asked", goals: ["Hỏi để làm rõ yêu cầu","Nhắc lại yêu cầu bằng lời của mình","Hẹn thời điểm phản hồi"], open: "Hi! So, we'd like the app to be more modern and faster. Can you do that by next month?" },
{ id: "deadline", lv: "B1", p: "clock", t: "Moving a deadline", vi: "Xin sếp thêm thời gian một cách lịch sự.", role: "Karen, a fair but demanding manager who needs a good reason before moving a deadline", goals: ["Nói rõ đang chậm và lý do","Đề xuất ngày mới","Đưa ra phương án thay thế"], open: "Hi, you wanted to talk to me? How is the report going?" },
{ id: "bug", lv: "B1", p: "bug", t: "Explaining a bug", vi: "Giải thích lỗi cho đồng nghiệp hoặc khách.", role: "Tom, a developer colleague who asks precise questions about a bug", goals: ["Mô tả lỗi xảy ra khi nào","Nêu các bước tái hiện","Nói mức độ ảnh hưởng"], open: "Hey, I saw your message about a bug. What exactly is happening?" },
{ id: "smalltalk", lv: "A2", p: "cup", t: "Small talk", vi: "Trò chuyện với đồng nghiệp nước ngoài lúc nghỉ.", role: "James, a cheerful foreign colleague chatting at the coffee machine", goals: ["Trả lời và hỏi lại","Kể một chuyện nhỏ về cuối tuần","Kết thúc trò chuyện lịch sự"], open: "Hey! Good to see you. How was your weekend?" },
{ id: "present", lv: "B2", p: "screen", t: "Demo and Q&A", vi: "Giới thiệu sản phẩm rồi trả lời câu hỏi.", role: "David, a curious customer watching a product demo, who asks simple follow-up questions", goals: ["Mở đầu bài demo","Giải thích một tính năng","Trả lời một câu hỏi khó"], open: "Thanks for having us. We're excited to see the product. Please go ahead!" },
{ id: "helpdesk", lv: "A2", p: "ear", t: "IT help desk", vi: "Gọi nhờ sửa máy tính, Excel hoặc Teams.", role: "Alex, a patient IT support agent who asks one question at a time", goals: ["Mô tả vấn đề","Làm theo hướng dẫn và báo kết quả","Cảm ơn và kết thúc cuộc gọi"], open: "IT support, this is Alex. How can I help you today?" },
{ id: "angry", lv: "B2", p: "brief", t: "An unhappy customer", vi: "Khách hàng bực vì hệ thống hay lỗi.", role: "Mr. Collins, a customer who is annoyed because the system failed twice this week, but calms down when he is taken seriously", goals: ["Xin lỗi và thể hiện sự thông cảm", "Giải thích nguyên nhân ngắn gọn", "Hứa việc cụ thể và thời hạn"], open: "I have to say, I'm really disappointed. Your system went down again this morning. What is going on?" },
{ id: "disagree", lv: "B2", p: "users", t: "Disagreeing with a plan", vi: "Phản đối một kế hoạch mà không làm mất lòng.", role: "Peter, a confident senior colleague who wants to rewrite the whole system from scratch", goals: ["Công nhận điểm hợp lý của đối phương", "Nêu lo ngại kèm lý do", "Đề xuất một cách khác"], open: "I've made up my mind. We should rewrite the whole system from scratch. You're with me on this, right?" },
{ id: "negotiate", lv: "C1", p: "cal", t: "Negotiating scope and budget", vi: "Thương lượng phạm vi và ngân sách với khách.", role: "Ms. Laurent, an experienced client who wants extra features for the same price and negotiates firmly but politely", goals: ["Bảo vệ phạm vi đã thống nhất", "Đưa ra một phương án nhượng bộ có điều kiện", "Chốt lại thỏa thuận bằng lời"], open: "I'll be frank with you. We need the mobile app as well, and I'm afraid there is no extra budget. How do you propose we handle this?" },
{ id: "exec", lv: "C1", p: "screen", t: "Explaining an outage to directors", vi: "Giải trình sự cố với ban giám đốc.", role: "Dr. Morgan, a demanding director with little technical knowledge who wants causes, impact and prevention in plain language", goals: ["Giải thích nguyên nhân bằng lời dễ hiểu", "Nêu mức ảnh hưởng", "Thuyết phục về cách phòng ngừa"], open: "I have ten minutes before the board meeting. In plain English, what went wrong yesterday, and why should I believe it won't happen again?" }
];
export const topics = [
["Describe your job to someone who doesn't work in IT.","Bạn làm gì mỗi ngày? Vì sao việc đó có ích?","A2"],
["Talk about a problem you solved at work.","Vấn đề là gì? Bạn làm gì? Kết quả ra sao?","B1"],
["Give an update on what you are working on this week.","Đã xong gì? Đang làm gì? Có gì cản trở?","B1"],
["Explain a tool you use every day.","Công cụ gì? Dùng để làm gì? Một mẹo hay?","A2"],
["Describe a good meeting and a bad meeting.","Điều gì khiến cuộc họp có ích hoặc mất thời gian?","B1"],
["Talk about a mistake you learned from.","Chuyện gì xảy ra? Bạn rút ra bài học gì?","B1"],
["Explain how your team works together.","Ai làm gì? Trao đổi bằng cách nào? Họp khi nào?","B1"],
["Should people work from home or at the office?","Ưu điểm, nhược điểm, ý kiến của bạn.","B2"],
["Introduce yourself in a job interview.","Nền tảng, kinh nghiệm, điểm mạnh, mục tiêu.","B1"],
["Describe a colleague you like working with.","Họ thế nào? Kể một ví dụ.","A2"],
["Explain how to do a simple task in Excel.","Trước tiên... Sau đó... Cuối cùng...","A2"],
["Talk about your career plans for the next two years.","Muốn học gì? Vì sao? Làm thế nào?","B1"],
["Introduce your family and your hometown.","Gia đình có ai? Quê bạn có gì?","A2"],
["Convince your manager to try a new tool.","Vấn đề hiện tại? Lợi ích? Chi phí và rủi ro?","B2"],
["Is it better to be a specialist or a generalist?","Nêu quan điểm, lý do và ví dụ.","B2"],
["Describe a time you disagreed with a colleague.","Chuyện gì? Hai bên nghĩ gì? Giải quyết ra sao?","B2"],
["How should a team balance speed and quality?","Khi nào chấp nhận làm nhanh? Ranh giới ở đâu?","C1"],
["How will AI change office work in the next five years?","Dự đoán, mức độ chắc chắn, hệ quả.","C1"],
["Should companies monitor how employees work from home?","Lập luận cả hai phía rồi kết luận.","C1"]
];
