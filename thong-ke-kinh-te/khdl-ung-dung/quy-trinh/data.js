window.PROJECT_DATA = {
  title: "Ứng dụng các thuật toán Machine Learning trong dự báo rủi ro không hoàn trả khoản vay đúng hạn của khách hàng cá nhân",
  subtitle: "Câu hỏi chính: Mô hình nào tốt nhất để hỗ trợ quyết định duyệt vay, khi duyệt nhầm và từ chối nhầm gây thiệt hại khác nhau? (“Tốt nhất” = tổng chi phí hai loại sai lầm thấp nhất, không chỉ AUC cao nhất.) Dữ liệu Home Credit — Nhóm 6, Khoa học dữ liệu ứng dụng, UEH",
  questions: [
    {
      id: "CH1",
      noiDung: "Dự báo: mô hình nào xếp hạng rủi ro tốt nhất?",
      phanTich: "ROC-AUC (chính) và PR-AUC: 5 phần xác thực chéo để xem tính nhất quán; kiểm định DeLong trên tập Test để kết luận (p-value hiệu chỉnh Holm).",
      mucDich: "Nhận ra hồ sơ rủi ro cao"
    },
    {
      id: "CH2",
      noiDung: "Quyết định: mô hình nào, ở ngưỡng nào, có tổng chi phí thấp nhất? Kết luận có đổi khi giả định chi phí thay đổi không?",
      phanTich: "Đường chi phí theo ngưỡng; precision, recall và tỷ lệ từ chối tại ngưỡng đã chọn; biểu đồ hiệu chỉnh, Brier score; phân tích độ nhạy theo tỷ lệ chi phí.",
      mucDich: "Đặt ngưỡng từ chối"
    },
    {
      id: "CH3",
      noiDung: "Đánh đổi: mô hình phức tạp có đáng dùng hơn Logistic Regression không?",
      phanTich: "Mức giảm chi phí Δ so với Logistic Regression: kiểm định bootstrap theo cặp (hiệu chỉnh Holm) và mức tối thiểu đặt trước 2%; thời gian chạy; khả năng giải thích.",
      mucDich: "Chọn mô hình để triển khai"
    }
  ],
  phases: [
    {
      id: "P1",
      ten: "Xác định vấn đề",
      moTa: "Làm rõ bối cảnh Home Credit, hai loại sai lầm bất đối xứng, câu hỏi nghiên cứu và phạm vi đề án."
    },
    {
      id: "P2",
      ten: "Tổng quan nghiên cứu",
      moTa: "Hệ thống hóa cơ sở lý thuyết (5C, cost-sensitive learning) và 6 nghiên cứu cốt lõi để xác định khoảng trống."
    },
    {
      id: "P3",
      ten: "Dữ liệu",
      moTa: "Thu thập bộ dữ liệu Home Credit Default Risk từ Kaggle, xác định biến mục tiêu và lưu trữ chung."
    },
    {
      id: "P4",
      ten: "Tiền xử lý và tạo đặc trưng",
      moTa: "Gộp các bảng phụ về đơn vị hồ sơ vay, tạo đặc trưng theo khung 5C, làm sạch và thiết lập pipeline chống rò rỉ dữ liệu."
    },
    {
      id: "P5",
      ten: "Mô hình hóa",
      moTa: "Huấn luyện song song ba mô hình (Logistic Regression, Random Forest, XGBoost) cùng hai quy tắc mốc trên cùng điều kiện."
    },
    {
      id: "P6",
      ten: "Đánh giá và chọn ngưỡng theo chi phí",
      moTa: "Hiệu chỉnh xác suất, xây dựng hàm chi phí theo giá trị khoản vay, dò ngưỡng tối ưu và phân tích độ nhạy."
    },
    {
      id: "P7",
      ten: "So sánh thống kê và giải thích",
      moTa: "Kiểm định DeLong (AUC) và bootstrap theo cặp (chi phí) trên tập Test, hiệu chỉnh Holm, áp dụng quy tắc quyết định cho CH1–CH3; diễn giải bằng kiểm định Wald (kèm VIF) và SHAP."
    },
    {
      id: "P8",
      ten: "Kết luận và báo cáo",
      moTa: "Tổng hợp khuyến nghị, nêu giới hạn, vấn đề đạo đức/công bằng và hoàn thiện đề án giai đoạn 2."
    }
  ],
  steps: [
    // P1: Xác định vấn đề
    {
      id: "S1",
      phase: "P1",
      ten: "Xác định bối cảnh, vấn đề và phạm vi",
      tomTat: "Định hình bài toán dự báo rủi ro không hoàn trả đúng hạn tại thời điểm nộp đơn cho Home Credit.",
      tacVu: [
        "Phân tích bối cảnh Home Credit (cost of risk 2018 là 9,4%, biên lãi ròng 15,8%)",
        "Phân biệt hai loại sai lầm: bỏ sót (FN) và báo nhầm (FP), chỉ ra hạn chế của accuracy (~92%)",
        "Xác định người ra quyết định là bộ phận phê duyệt tín dụng",
        "Chốt đơn vị phân tích là một hồ sơ vay tại thời điểm nộp đơn (dự báo, không nhân quả)"
      ],
      dauVao: "Báo cáo Home Credit B.V. (2019), mô tả cuộc thi Kaggle Home Credit Group (2018)",
      dauRa: "Mô tả bối cảnh, vấn đề nghiên cứu và phạm vi (Mục 1.1–1.5)",
      congCu: "(cần nhóm xác nhận)",
      cauHoi: ["CH1", "CH2", "CH3"],
      truoc: [],
      songSongVoi: [],
      trangThai: "xong"
    },
    {
      id: "S2",
      phase: "P1",
      ten: "Xây dựng mục tiêu và 3 câu hỏi nghiên cứu",
      tomTat: "Cụ thể hóa mục tiêu chung thành CH1, CH2, CH3 gắn với phân tích và quyết định quản trị.",
      tacVu: [
        "Thiết lập câu hỏi CH1 về khả năng xếp hạng rủi ro ổn định",
        "Thiết lập câu hỏi CH2 về mô hình và ngưỡng có tổng chi phí thấp nhất",
        "Thiết lập câu hỏi CH3 về đánh đổi chi phí giảm được với thời gian tính toán và độ khó giải thích"
      ],
      dauVao: "Vấn đề nghiên cứu từ S1",
      dauRa: "Bảng 1. Câu hỏi nghiên cứu và cách trả lời",
      congCu: "(cần nhóm xác nhận)",
      cauHoi: ["CH1", "CH2", "CH3"],
      truoc: ["S1"],
      songSongVoi: [],
      trangThai: "xong"
    },

    // P2: Tổng quan nghiên cứu
    {
      id: "S3",
      phase: "P2",
      ten: "Hệ thống cơ sở lý thuyết",
      tomTat: "Tổng hợp lý thuyết thông tin bất cân xứng, khung 5C và học nhạy với chi phí.",
      tacVu: [
        "Trình bày thông tin bất cân xứng và chấm điểm tín dụng (Stiglitz & Weiss, 1981)",
        "Áp dụng khung 5C (character, capacity, capital, collateral, conditions) làm khung chọn thuộc tính",
        "Xây dựng công thức ngưỡng lý thuyết nhạy với chi phí p* = CFP / (CFP + CFN) (Elkan, 2001)"
      ],
      dauVao: "Tài liệu lý thuyết tín dụng và học máy nhạy với chi phí",
      dauRa: "Cơ sở lý thuyết và công thức ngưỡng lý thuyết (Mục 2.1–2.2)",
      congCu: "(cần nhóm xác nhận)",
      cauHoi: ["CH2"],
      truoc: ["S2"],
      songSongVoi: ["S4"],
      trangThai: "xong"
    },
    {
      id: "S4",
      phase: "P2",
      ten: "Tổng quan 6 nghiên cứu cốt lõi và tìm khoảng trống",
      tomTat: "Phân tích 6 nghiên cứu theo 4 chủ đề để định vị đóng góp của đề án.",
      tacVu: [
        "Khảo sát so sánh thuật toán tín dụng (Lessmann et al., 2015; Gunnarsson et al., 2021)",
        "Khảo sát đánh giá theo chi phí/lợi nhuận (Verbraken et al., 2014; Bahnsen et al., 2014)",
        "Lựa chọn họ mô hình cho dữ liệu bảng: mô hình cây như Random Forest, XGBoost vẫn dẫn đầu so với học sâu (Grinsztajn et al., 2022)",
        "Đối chiếu nghiên cứu gần nhất trên Home Credit (Oliveira & Sergio, 2026; luận văn Truong, 2026 với Logistic, Random Forest, XGBoost, LightGBM) và chốt 3 điểm khác biệt"
      ],
      dauVao: "6 nghiên cứu cốt lõi và luận văn Truong (2026)",
      dauRa: "Bảng 2. Sáu nghiên cứu cốt lõi và khoảng trống nghiên cứu (Mục 2.3)",
      congCu: "(cần nhóm xác nhận)",
      cauHoi: ["CH1", "CH2", "CH3"],
      truoc: ["S2"],
      songSongVoi: ["S3"],
      trangThai: "xong"
    },

    // P3: Dữ liệu
    {
      id: "S5",
      phase: "P3",
      ten: "Thu thập và lưu trữ dữ liệu Home Credit",
      tomTat: "Tải bộ dữ liệu ẩn danh Home Credit Default Risk từ Kaggle và thiết lập kho lưu trữ chung.",
      tacVu: [
        "Tải trực tiếp bộ dữ liệu Home Credit Default Risk theo điều khoản Kaggle",
        "Lưu trữ trên Google Drive chung của nhóm",
        "Loại bỏ tệp application_test vì không có nhãn TARGET",
        "Ánh xạ biến mục tiêu TARGET và các bảng phụ (application_train, bureau, bureau_balance, previous_application, installments_payments, POS, credit_card)"
      ],
      dauVao: "Bộ dữ liệu Kaggle Home Credit Default Risk (2018)",
      dauRa: "Dữ liệu thô trên Google Drive chung và sơ đồ quan hệ bảng (Hình 1)",
      congCu: "Kaggle, Google Drive",
      cauHoi: ["CH1", "CH2", "CH3"],
      truoc: ["S3", "S4"],
      songSongVoi: [],
      trangThai: "xong"
    },

    // P4: Tiền xử lý và tạo đặc trưng
    {
      id: "S6",
      phase: "P4",
      ten: "Gộp bảng phụ và tạo đặc trưng theo khung 5C",
      tomTat: "Tổng hợp thông tin lịch sử từ các bảng phụ về đơn vị hồ sơ vay i chỉ dùng dữ liệu trước ngày nộp đơn.",
      tacVu: [
        "Tổng hợp mỗi bảng phụ bằng số lượng, trung bình, cực đại và giá trị gần nhất trước ngày 0",
        "Tạo các biến tiêu biểu: AnnuityToIncome, CreditToIncome, DebtToIncome, PaymentGap, LateShare, RefusedShare",
        "Xây dựng bộ 210 thuộc tính theo Bảng 3 (bản thử đã tạo được 210 thuộc tính)",
        "Xác lập kỳ vọng dấu cho các biến chính (Bảng 6)"
      ],
      dauVao: "Các bảng dữ liệu thô từ S5, khung thuộc tính Bảng 3",
      dauRa: "Bảng dữ liệu phẳng theo SK_ID_CURR (dự kiến ~210 thuộc tính như bản thử)",
      congCu: "(cần nhóm xác nhận)",
      cauHoi: ["CH1", "CH2"],
      truoc: ["S5"],
      songSongVoi: [],
      trangThai: "dang-lam"
    },
    {
      id: "S7",
      phase: "P4",
      ten: "Làm sạch, khám phá dữ liệu (EDA) và chia tập dữ liệu",
      tomTat: "Kiểm tra bất thường, chia Development/Test 80/20 và thiết lập quy tắc xử lý thiếu trong pipeline chống rò rỉ.",
      tacVu: [
        "Khám phá dữ liệu (EDA) và kiểm tra giá trị bất thường (ví dụ DAYS_EMPLOYED dương)",
        "Chia tách dữ liệu thành Development (80%) và khóa tập Test (20%, ~61.503 hồ sơ ở bản thử)",
        "Thiết lập 5 phần xác thực chéo (5-fold CV) trên Development, giữ nguyên tỷ lệ lớp (~8%)",
        "Cấu hình pipeline: điền trung vị + biến cờ báo thiếu, chuẩn hóa và mã hóa chỉ học trên tập huấn luyện của mỗi fold (cho Logistic Regression và Random Forest); XGBoost xử lý trực tiếp giá trị thiếu"
      ],
      dauVao: "Bảng dữ liệu phẳng từ S6",
      dauRa: "Báo cáo EDA, tập Development/Test đã khóa và pipeline tiền xử lý sạch rò rỉ",
      congCu: "(cần nhóm xác nhận)",
      cauHoi: ["CH1", "CH2", "CH3"],
      truoc: ["S6"],
      songSongVoi: [],
      trangThai: "chua"
    },

    // P5: Mô hình hóa
    {
      id: "S8",
      phase: "P5",
      ten: "Thiết lập hai quy tắc mốc (Duyệt tất cả / Từ chối tất cả)",
      tomTat: "Tính toán chi phí cơ sở cho hai quy tắc đơn giản để làm mốc đối chiếu cho ba mô hình.",
      tacVu: [
        "Mô phỏng quy tắc 'Duyệt tất cả' (đạt accuracy ~92%, bỏ sót toàn bộ nhóm gặp khó khăn)",
        "Mô phỏng quy tắc 'Từ chối tất cả'",
        "Ghi nhận tổng chi phí trên 100 đơn vị tiền vay làm mốc so sánh"
      ],
      dauVao: "Tập Development và Test từ S7, hàm chi phí từ thiết kế đánh giá",
      dauRa: "Điểm mốc chi phí của hai quy tắc cơ sở",
      congCu: "(cần nhóm xác nhận)",
      cauHoi: ["CH2"],
      truoc: ["S7"],
      songSongVoi: ["S9", "S10", "S11"],
      trangThai: "dang-lam"
    },
    {
      id: "S9",
      phase: "P5",
      ten: "Huấn luyện và dò tham số Logistic Regression",
      tomTat: "Xây dựng mô hình mốc dễ giải thích bằng hợp lý cực đại có phạt L2 (hoặc L1).",
      tacVu: [
        "Huấn luyện Logistic Regression trên 5 phần xác thực chéo (cùng số lần thử tham số tối đa với hai mô hình kia)",
        "Dò siêu tham số: C và kiểu phạt (L1/L2)",
        "Lưu dự báo ngoài mẫu (out-of-fold) trên Development",
        "Đo thời gian huấn luyện, thời gian dự báo và ghi nhận phần cứng (CPU/GPU)"
      ],
      dauVao: "Pipeline và dữ liệu Development từ S7",
      dauRa: "Mô hình Logistic Regression (đã chạy thử ROC-AUC ~0,74; cần chạy lại chuẩn hóa ở giai đoạn 2), dự báo out-of-fold, hệ số hồi quy",
      congCu: "(cần nhóm xác nhận)",
      cauHoi: ["CH1", "CH2", "CH3"],
      truoc: ["S7"],
      songSongVoi: ["S8", "S10", "S11"],
      trangThai: "dang-lam"
    },
    {
      id: "S10",
      phase: "P5",
      ten: "Huấn luyện và dò tham số XGBoost",
      tomTat: "Huấn luyện mô hình tăng cường cây quyết định để bắt quan hệ phi tuyến và tương tác.",
      tacVu: [
        "Huấn luyện XGBoost trên 5 phần xác thực chéo (cùng cách chia và số lần thử tham số tối đa)",
        "Dò siêu tham số: số cây, độ sâu, tốc độ học, tỷ lệ lấy mẫu",
        "Lưu dự báo ngoài mẫu (out-of-fold) trên Development",
        "Đo thời gian huấn luyện, thời gian dự báo và ghi nhận phần cứng (CPU/GPU)"
      ],
      dauVao: "Dữ liệu Development từ S7 (không điền trung vị vì XGBoost xử lý trực tiếp thiếu)",
      dauRa: "Mô hình XGBoost, dự báo out-of-fold trên Development và dự báo Test",
      congCu: "XGBoost (phần cứng cần nhóm xác nhận)",
      cauHoi: ["CH1", "CH2", "CH3"],
      truoc: ["S7"],
      songSongVoi: ["S8", "S9", "S11"],
      trangThai: "chua"
    },
    {
      id: "S11",
      phase: "P5",
      ten: "Huấn luyện và dò tham số Random Forest",
      tomTat: "Huấn luyện tổ hợp nhiều cây quyết định, mỗi cây học trên một mẫu bootstrap và chỉ xét một tập con đặc trưng khi tách nhánh (Breiman, 2001).",
      tacVu: [
        "Điền trung vị kèm biến cờ báo thiếu trong pipeline (chỉ học từ phần huấn luyện của mỗi lượt)",
        "Huấn luyện Random Forest trên 5 phần xác thực chéo (cùng cách chia và số lần thử tham số tối đa)",
        "Dò siêu tham số: số cây, độ sâu, số đặc trưng mỗi lần tách, cỡ lá tối thiểu",
        "Lưu dự báo ngoài mẫu (out-of-fold); đo thời gian huấn luyện và thời gian dự báo (mô hình lớn, dự báo chậm hơn)"
      ],
      dauVao: "Pipeline và dữ liệu Development từ S7",
      dauRa: "Mô hình Random Forest, dự báo out-of-fold trên Development và dự báo Test",
      congCu: "Random Forest (thư viện cụ thể cần nhóm xác nhận)",
      cauHoi: ["CH1", "CH2", "CH3"],
      truoc: ["S7"],
      songSongVoi: ["S8", "S9", "S10"],
      trangThai: "chua"
    },

    // P6: Đánh giá và chọn ngưỡng theo chi phí
    {
      id: "S12",
      phase: "P6",
      ten: "Hiệu chỉnh xác suất (Platt scaling)",
      tomTat: "Hiệu chỉnh xác suất dự báo để đảm bảo độ tin cậy khi áp dụng công thức ngưỡng lý thuyết p*.",
      tacVu: [
        "Huấn luyện bộ hiệu chỉnh Platt scaling trên dự báo ngoài mẫu (out-of-fold) của Development cho cả 3 mô hình",
        "Khóa bộ hiệu chỉnh trước khi chấm tập Test",
        "Kiểm tra chất lượng xác suất bằng biểu đồ hiệu chỉnh và Brier score trên tập Test"
      ],
      dauVao: "Dự báo out-of-fold từ S9, S10, S11",
      dauRa: "Bộ hiệu chỉnh Platt scaling đã khóa, biểu đồ hiệu chỉnh và Brier score",
      congCu: "(cần nhóm xác nhận)",
      cauHoi: ["CH2"],
      truoc: ["S9", "S10", "S11"],
      songSongVoi: [],
      trangThai: "chua"
    },
    {
      id: "S13",
      phase: "P6",
      ten: "Tính chi phí theo khoản vay, dò ngưỡng và phân tích độ nhạy",
      tomTat: "Áp dụng hàm chi phí theo AMT_CREDIT để chọn ngưỡng tối ưu và kiểm tra độ vững qua nhiều kịch bản chi phí.",
      tacVu: [
        "Xây dựng hàm chi phí theo giá trị khoản vay AMT_CREDIT (báo cáo trên 100 đơn vị tiền vay; đối chiếu thêm bản đếm theo số hồ sơ)",
        "Áp kịch bản cơ sở: báo nhầm 15,5 đơn vị lãi, bỏ sót 74,9 đơn vị LGD (tỷ lệ ~4,8 lần, p* ≈ 0,171)",
        "Dò ngưỡng có tổng chi phí thấp nhất trên dự báo ngoài mẫu Development rồi khóa lại cho Test",
        "Kiểm tra độ nhạy qua 5 kịch bản tỷ lệ chi phí: 2, 3, 4,8 (cơ sở), 7 và 10 lần (Bảng 10)"
      ],
      dauVao: "Xác suất đã hiệu chỉnh từ S12, cột AMT_CREDIT, kết quả mốc từ S8",
      dauRa: "Đường chi phí theo ngưỡng, ngưỡng tối ưu đã khóa, precision/recall/tỷ lệ từ chối và bảng độ nhạy",
      congCu: "(cần nhóm xác nhận)",
      cauHoi: ["CH2"],
      truoc: ["S8", "S12"],
      songSongVoi: [],
      trangThai: "chua"
    },

    // P7: So sánh thống kê và giải thích
    {
      id: "S14",
      phase: "P7",
      ten: "Kiểm định DeLong, bootstrap theo cặp và chốt kết luận",
      tomTat: "Chấm một lần trên tập Test; so sánh AUC bằng DeLong, chi phí bằng bootstrap theo cặp 2.000 lần, hiệu chỉnh Holm và áp dụng quy tắc quyết định đặt trước cho CH1–CH3.",
      tacVu: [
        "CH1: so sánh ROC-AUC từng cặp mô hình bằng kiểm định DeLong trên Test (H₀: hai AUC bằng nhau); chênh lệch qua 5 phần xác thực chéo chỉ là bằng chứng hỗ trợ",
        "CH2, CH3: bootstrap theo cặp 2.000 lần trên hồ sơ Test cho chênh lệch tổng chi phí và mức giảm Δ so với Logistic Regression (H₀: chênh lệch bằng 0)",
        "Hiệu chỉnh Holm cho p-value của DeLong và bootstrap vì mỗi câu hỏi so sánh ba cặp mô hình",
        "Chốt mô hình phức tạp khi đạt cả 3 điều kiện: có ý nghĩa thống kê (bác bỏ H₀ ở mức 5% sau Holm), thực tiễn (Δ ≥ 2%), vững qua phần lớn kịch bản Bảng 10; nếu không, giữ Logistic Regression",
        "Nếu tài nguyên cho phép: chạy Random Forest và XGBoost với 3 seed và báo cáo cả ba kết quả",
        "Đối chiếu thời gian huấn luyện, thời gian dự báo và phần cứng giữa 3 mô hình"
      ],
      dauVao: "Kết quả xếp hạng từ S9–S11 và kết quả chi phí/ngưỡng từ S13",
      dauRa: "Kết luận chính thức cho CH1, CH2, CH3 và lựa chọn mô hình cuối cùng",
      congCu: "(cần nhóm xác nhận)",
      cauHoi: ["CH1", "CH2", "CH3"],
      truoc: ["S13"],
      songSongVoi: ["S15"],
      trangThai: "chua"
    },
    {
      id: "S15",
      phase: "P7",
      ten: "Giải thích mô hình và kiểm tra rò rỉ",
      tomTat: "Dùng hệ số hồi quy và SHAP để diễn giải các yếu tố quan trọng và đối chiếu với khung 5C.",
      tacVu: [
        "Giải thích Logistic Regression bằng hệ số hồi quy (odds ratio exp(β))",
        "Kiểm định Wald trên một Logistic Regression riêng, không phạt, gồm các biến tiêu biểu ở Bảng 6 (H₀: β = 0); tính VIF trước, biến có VIF > 10 được xem xét bỏ hoặc gộp",
        "Giải thích Random Forest và XGBoost bằng SHAP (Lundberg & Lee, 2017)",
        "Đối chiếu thuộc tính quan trọng nhất với khung 5C (Bảng 3) và kỳ vọng dấu (Bảng 6)",
        "Rà soát lại nguy cơ rò rỉ dữ liệu nếu có biến quan trọng bất thường không có căn cứ lý thuyết"
      ],
      dauVao: "Ba mô hình đã huấn luyện từ S9, S10, S11",
      dauRa: "Bảng/biểu đồ giải thích mô hình bằng hệ số và SHAP",
      congCu: "SHAP (ngôn ngữ/thư viện cụ thể cần nhóm xác nhận)",
      cauHoi: ["CH3"],
      truoc: ["S9", "S10", "S11"],
      songSongVoi: ["S14"],
      trangThai: "chua"
    },

    // P8: Kết luận và báo cáo
    {
      id: "S16",
      phase: "P8",
      ten: "Đánh giá giới hạn, đạo đức và công bằng",
      tomTat: "Ghi nhận rõ các hạn chế phương pháp luận và vấn đề đạo đức khi áp dụng mô hình tín dụng.",
      tacVu: [
        "Phân tích thiên lệch chọn mẫu (reject inference, Crook & Banasik, 2004)",
        "Nêu hạn chế không kiểm tra được theo thời gian (chỉ có ngày tương đối) và phạm vi suy rộng (dữ liệu 2018)",
        "Ghi nhận vấn đề công bằng với biến nhạy cảm (giới tính, tuổi) và yêu cầu bảo mật dữ liệu ẩn danh"
      ],
      dauVao: "Kết quả từ S14, S15 và tài liệu tham khảo",
      dauRa: "Mục giới hạn và vấn đề đạo đức hoàn chỉnh",
      congCu: "(cần nhóm xác nhận)",
      cauHoi: ["CH2", "CH3"],
      truoc: ["S14", "S15"],
      songSongVoi: [],
      trangThai: "dang-lam"
    },
    {
      id: "S17",
      phase: "P8",
      ten: "Viết báo cáo, khuyến nghị và chuẩn bị trình bày",
      tomTat: "Tổng hợp toàn bộ kết quả giai đoạn 2 thành báo cáo hoàn chỉnh và đề xuất ngưỡng duyệt vay.",
      tacVu: [
        "Viết báo cáo tổng hợp trả lời đầy đủ CH1, CH2, CH3",
        "Đề xuất khuyến nghị mô hình và ngưỡng từ chối cho bộ phận phê duyệt tín dụng",
        "Hoàn thiện slide và chuẩn bị trình bày (Tuần 5, Bảng 12)"
      ],
      dauVao: "Toàn bộ kết quả từ S14, S15, S16",
      dauRa: "Đề án hoàn chỉnh và bài trình bày",
      congCu: "(cần nhóm xác nhận)",
      cauHoi: ["CH1", "CH2", "CH3"],
      truoc: ["S16"],
      songSongVoi: [],
      trangThai: "chua"
    }
  ]
};
