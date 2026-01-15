$(function() {
    fastCash();
    
    // 레이어 닫기 버튼 클릭 이벤트
    $('.layerClose').on('click', function() {
        $('.amountKrw').val(0);
    });
    
    // 숫자만 입력되도록 처리
    $('.amountKrw').on('keypress', function(e) {
        // 숫자(0-9)와 특수키(백스페이스, 삭제, 탭, 화살표 등)만 허용
        var charCode = (e.which) ? e.which : e.keyCode;
        if (charCode > 31 && (charCode < 48 || charCode > 57)) {
            e.preventDefault();
            return false;
        }
    });
    
    // 입력 시 숫자가 아닌 문자 제거
    $('.amountKrw').on('input', function() {
        var value = $(this).val();
        // 숫자가 아닌 문자 제거
        var numericValue = value.replace(/[^0-9]/g, '');
        $(this).val(numericValue);
    });
    
    // 붙여넣기 시 숫자만 허용
    $('.amountKrw').on('paste', function(e) {
        e.preventDefault();
        var paste = (e.originalEvent || e).clipboardData.getData('text');
        // 숫자만 추출
        var numericValue = paste.replace(/[^0-9]/g, '');
        $(this).val(numericValue);
    });
    
    // 보너스 아이템 클릭 시 active 클래스 토글 (단일 선택)
    $('.bonus-item').on('click', function() {
        // 모든 bonus-item에서 active 클래스 제거
        $('.bonus-item').removeClass('active');
        // 클릭한 항목에만 active 클래스 추가
        $(this).addClass('active');
    });
});

// 빠른 금액 입력 기능
function fastCash() {
    // 각 fastCash 요소에 대해 클릭 이벤트 처리
    $('.fastCash').each(function() {
        var $container = $(this);
        // 가장 가까운 탭 컨테이너에서 input 찾기 (다른 탭에서도 사용 가능)
        var $tabCont = $container.closest('.cont-tab-area, .default-tab-cont');
        var $input = $tabCont.find('.amountKrw').first();
        var maxAmount = 100000000; // 최대 금액 설정 (1억)

        // input이 없으면 스킵
        if (!$input.length) {
            return;
        }

        // 텍스트를 금액으로 변환하는 함수
        function parseAmount(text) {
            text = text.trim();
            
            // "+1만", "+3만" 등의 형식 파싱
            if (text.indexOf('+') === 0 && text.indexOf('만') > 0) {
                var numStr = text.replace(/[+만]/g, '');
                var num = parseFloat(numStr);
                return num * 10000; // 만원 단위를 원으로 변환
            }
            
            // 기존 숫자 형식 (쉼표 포함)
            return parseInt(text.replace(/,/g, ''), 10) || 0;
        }

        $container.find('div').on('click', function() {
            var selectedText = $(this).text().trim();
            var currentAmount = parseInt($input.val().replace(/,/g, ''), 10) || 0;

            // RESET 클릭 시 input 값 0으로 설정
            if (selectedText === "RESET") {
                $input.val(0);
            } 
            // MAX 클릭 시 input 값 최대 금액으로 설정
            else if (selectedText === "MAX") {
                $input.val(maxAmount.toLocaleString());
            }
            // 전액 클릭 시 .amountValue의 금액만 추출하여 input에 설정
            else if (selectedText === "전액") {
                var $amountValue = $tabCont.find('.amountValue').first();
                if ($amountValue.length) {
                    // "971,000 원" 형식에서 숫자만 추출
                    var amountValueText = $amountValue.text().trim();
                    var fullAmount = parseInt(amountValueText.replace(/[^0-9]/g, ''), 10) || 0;
                    
                    if (fullAmount > 0) {
                        // 쉼표 포함하여 입력
                        $input.val(fullAmount.toLocaleString());
                    }
                }
            }
            // 일반 금액 클릭 시 해당 금액을 더함
            else {
                var addAmount = parseAmount(selectedText);
                var newAmount = currentAmount + addAmount;
                
                // 새로운 금액이 최대 금액을 초과하는지 확인
                if (newAmount <= maxAmount) {
                    $input.val(newAmount.toLocaleString());
                } else {
                    alert("최대 금액을 초과할 수 없습니다.");
                }
            }
        });
    });
}
