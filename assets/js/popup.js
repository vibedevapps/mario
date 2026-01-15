// 레이어팝업 공통
var popupModule = {
	data: {
		popupView: String,
		isMulti: false,
	},
	popupShow: function (obj, bMulti = false, callback) {
		this.data.popupView = obj
		$(obj).toggleClass('view');
		this.popCenter();
		this.data.isMulti = bMulti;
		if (bMulti) {
			this.setMulti();
		} else {
			this.setPopup(callback);
		}
	},
	setMulti: function () {
		var $targetBody = $('body');
		var bgMaskHtml = '';
		bgMaskHtml = '<div class="bg-mask-multi"></div>';
		$targetBody.append(bgMaskHtml);
		$targetBody.css({ 'overflow': 'hidden' });
		$targetBody.bind('touchmove', function (e) { e.preventDefault() });

		$('.multiClose').click(function () {
			popupModule.multiClose();
		});

		// 타겟영역을 제외하고 클릭했을 시 팝업 숨김처리
		$targetBody.on('click', function (e) {
			var $tgPoint = $(e.target);
			var $popCallBtn = $tgPoint.hasClass('btnLayer');
			var $popArea = $tgPoint.hasClass('popup-multi');

			var $bgMaskArea = $tgPoint.hasClass('bg-mask-multi');
			var $bgMask = $('.bg-mask-multi');

			if (!$popCallBtn && !$popArea && $bgMaskArea) {
				popupModule.multiClose();
			}
		});
	},
	multiClose: function () {
		this.data.isMulti = false;
		$('.popup-multi').removeClass('view');
		$('.popup-multi').css({ 'top': '', 'left': '' });
		$('.bg-mask-multi').remove();
		$('body').css({ 'overflow': '' });
		$('body').unbind('touchmove');
	},
	setPopup: function (callback) {
		var $targetBody = $('body');
		var bgMaskHtml = '';
		bgMaskHtml = '<div class="bg-mask"></div>';
		$targetBody.append(bgMaskHtml);
		$targetBody.css({ 'overflow': 'hidden' });
		$targetBody.bind('touchmove', function (e) { e.preventDefault() });

		$('.layerClose').click(function () {
			popClose();
		});
		// 타겟영역을 제외하고 클릭했을 시 팝업 숨김처리.
		$targetBody.on('click', function (e) {
			var $tgPoint = $(e.target);
			var $popCallBtn = $tgPoint.hasClass('btnLayer');
			var $popArea = $tgPoint.hasClass('popup-box');

			var $bgMaskArea = $tgPoint.hasClass('bg-mask');
			var $bgMask = $('.bg-mask');

			if (!$popCallBtn && !$popArea && $bgMaskArea) {
				popClose();
			}
		});
		function popClose() {
			//var $targetBody = $('body');
			if (popupModule.data.isMulti === true) {
				return;
			}
			if (typeof callback == 'function') {
				callback();
			}

			$('.popup-box').removeClass('view');
			$('.popup-box').css({ 'top': '', 'left': '' });
			$('.bg-mask').remove();
			$targetBody.css({ 'overflow': '' });
			$targetBody.unbind('touchmove');
			//popupModule.audioStop();
		}
		// 리사이즈 이벤트 후처리
		$(window).resize(function () {
			if (this.resizeTO) {
				clearTimeout(this.resizeTO);
			}
			this.resizeTO = setTimeout(function () {
				$(this).trigger('resizeEnd');
			}, 0);
		});

		$(window).on('resizeEnd', function () {
			console.log('resizeEnd');
			popupModule.popCenter();
		});
	},
	popCenter: function () {
		var popupCont = $(this.data.popupView);
		var leftPos = ($(window).scrollLeft() + ($(window).width() - popupCont.width()) / 2);
		var topPos = ($(window).scrollTop() + ($(window).height() - popupCont.height()) / 2);
		popupCont.css({ 'left': leftPos, 'top': topPos });
	},
	// 화면 크기 전환 시 모든 팝업 깔끔하게 닫기 (mobileNoticeLayer 제외 - PC에서도 사용)
	closeAllPopupsOnResize: function () {
		var $popups = $('.popup-box.view, .popup-multi.view');
		if ($popups.length > 0) {
			// 클래스만 제거하고 인라인 스타일은 제거 (모바일로 돌아왔을 때 정상 작동하도록)
			$popups.removeClass('view').css({ 'display': '', 'visibility': '', 'opacity': '', 'top': '', 'left': '' });
			$('.bg-mask').remove();
			$('.bg-mask-multi').remove();
			$('body').css({ 'overflow': '' }).unbind('touchmove');
		}
	},
};

// 화면 크기 전환 시 모든 팝업 깔끔하게 닫기 (모바일 -> 웹 전환 시 잔상 방지)
(function() {
	var resizeTimer, prevWidth = window.innerWidth;
	$(window).on('resize', function() {
		clearTimeout(resizeTimer);
		resizeTimer = setTimeout(function() {
			var currentWidth = window.innerWidth;
			// 모바일에서 PC로 전환될 때 (768px 이상) 팝업 닫기
			if (prevWidth <= 767 && currentWidth >= 768) {
				popupModule.closeAllPopupsOnResize();
			}
			prevWidth = currentWidth;
		}, 50); // 빠른 반응을 위해 50ms로 단축
	});
})();