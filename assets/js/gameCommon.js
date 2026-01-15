$(function() {
    // 즐겨찾기 버튼 초기화
    initFavoriteBtn();
});

// 즐겨찾기 버튼 클릭 이벤트 초기화
function initFavoriteBtn() {
    $(document).on('click', '.favoriteBtn', function(e) {
        e.stopPropagation(); // 카드 클릭 이벤트 전파 방지
        
        var $btn = $(this);
        var $icon = $btn.find('.icon use');
        
        // .save 클래스 토글
        $btn.toggleClass('save');
        
        // 아이콘 변경
        if ($btn.hasClass('save')) {
            $icon.attr('href', '#icon_Star_Fill');
        } else {
            $icon.attr('href', '#icon_Star_Outline');
        }
    });
}

