$(function () {
    $(".gameSelectName .game-container").on("click", function() {
    var index = $(this).index(); // 클릭한 요소의 인덱스 가져오기

    // 1. 클릭한 .game-container에 active 클래스 추가 및 다른 요소들의 active 클래스 제거
    $(this).addClass("active").siblings().removeClass("active");

    // 2. .bannerCont 안에 해당 인덱스의 이미지에 active 클래스 추가, 나머지는 제거
    $(".bannerCont img").eq(index).addClass("active").siblings().removeClass("active");

    // 3. .gameCharacterCont 안에 해당 인덱스의 이미지에 active 클래스 추가, 나머지는 제거
    $(".gameCharacterCont img").eq(index).addClass("active").siblings().removeClass("active");

    // 4. .SlotGamesList 안에 해당 인덱스의 .listContainer에 show 클래스 추가, 나머지는 제거
    $(".SlotGamesList .listContainer").eq(index).addClass("show").siblings().removeClass("show");
    });
});