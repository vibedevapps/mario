// 팝업 높이 조정 큐 및 상태 관리 (전역 변수)
var popupHeightQueue = [];
var isAdjusting = false;
var resizeTimeout = null;
var debounceTimeout = {};
var centerPopupTimeout = {}; // 중앙 정렬 디바운싱

// 팝업 높이 조정 큐에 추가 (전역 함수)
function queuePopupHeightAdjust($popup, skipVisibility) {
    return queuePopupHeightAdjustWithFlag($popup, skipVisibility);
}

// 팝업 높이 조정 큐에 추가 (내부 함수, skipVisibility 플래그 지원)
function queuePopupHeightAdjustWithFlag($popup, skipVisibility) {
    if (!$popup || !$popup.length) return;
    if (!$popup.hasClass('view') || !$popup.hasClass('boardHeightResize')) return;
    
    // 이미 큐에 있는지 확인 (중복 방지)
    var popupElement = $popup[0];
    var existingIndex = -1;
    popupHeightQueue.some(function(item, index) {
        if (item[0] === popupElement) {
            existingIndex = index;
            return true;
        }
        return false;
    });
    
    if (existingIndex >= 0) {
        // 이미 큐에 있으면 skipVisibility 플래그 업데이트
        popupHeightQueue[existingIndex] = [$popup, skipVisibility || false];
    } else {
        // 큐에 없으면 추가
        popupHeightQueue.push([$popup, skipVisibility || false]);
    }
    
    // 큐 처리 시작
    processPopupHeightQueue();
}

// 큐에서 특정 팝업 제거 (전역 함수)
function removePopupFromQueue($popup) {
    if (!$popup || !$popup.length) return;
    
    var popupElement = $popup[0];
    popupHeightQueue = popupHeightQueue.filter(function(item) {
        return item[0] !== popupElement;
    });
    
    // 디바운싱 타이머도 취소
    var popupId = $popup.attr('class') || '';
    if (debounceTimeout[popupId]) {
        clearTimeout(debounceTimeout[popupId]);
        delete debounceTimeout[popupId];
    }
}

// 큐 처리 함수 (전역 함수)
function processPopupHeightQueue() {
    // 이미 처리 중이면 대기
    if (isAdjusting) return;
    
    // 큐가 비어있으면 종료
    if (popupHeightQueue.length === 0) return;
    
    // 큐에서 닫힌 팝업 제거 (필터링)
    popupHeightQueue = popupHeightQueue.filter(function(item) {
        // 큐 아이템이 배열 형태인지 확인
        var $popup = Array.isArray(item) ? item[0] : item;
        return $popup && $popup.length && $popup.hasClass('view') && $popup.hasClass('boardHeightResize');
    });
    
    // 필터링 후 큐가 비어있으면 종료
    if (popupHeightQueue.length === 0) return;
    
    // 처리 시작
    isAdjusting = true;
    var queueItem = popupHeightQueue.shift();
    var $popup = Array.isArray(queueItem) ? queueItem[0] : queueItem;
    var skipVisibility = Array.isArray(queueItem) ? (queueItem[1] || false) : false;
    
    // 팝업이 여전히 유효한지 확인 (닫혔을 수 있음)
    if (!$popup || !$popup.length || !$popup.hasClass('view') || !$popup.hasClass('boardHeightResize')) {
        // 유효하지 않으면 다음 항목 처리
        isAdjusting = false;
        processPopupHeightQueue();
        return;
    }
    
    // 실제 높이 조정 실행 (skipVisibility 플래그 전달)
    adjustPopupHeightInternal($popup, skipVisibility);
    
    // 조정 완료 후 다음 항목 처리
    setTimeout(function() {
        isAdjusting = false;
        processPopupHeightQueue();
    }, 50);
}

// 게시판 슬라이드 기능 초기화
$(function() {
    // 초기 로드 시 모든 슬라이드 초기화
    initAllBoardSlides();
    if ($('#summernote').length && typeof $.fn.summernote !== 'undefined') {
        initSummernote();
    }
    if ($('#imageUpload').length) {
        initImageUpload();
    }
    if ($('.btnSelectComplete').length) {
        initBetAttachment();
        initReplayAttachment();
    }
    if ($('#noticeAll').length) {
        initNoticeAllTab();
    }
    
    // datePicker
    if (typeof jQuery.fn.datetimepicker !== 'undefined') {
        $('.datetimepicker').each(function () {
            $(this).datetimepicker({
                lang: 'ko',
                timepicker: false,
                format: 'Y-m-d',
                value: 'today'
            });
        });

        // datetimepicker가 로드되어 있고 setLocale 메서드가 있는 경우에만 실행
        if (typeof jQuery.datetimepicker !== 'undefined' && typeof jQuery.datetimepicker.setLocale === 'function') {
            jQuery.datetimepicker.setLocale('kr');
        }
    }

    // 팝업이 열릴 때 높이 조정
    // 모든 .boardHeightResize 요소에 대해 관찰자 설정
    $('.boardHeightResize').each(function() {
        var $popup = $(this);
        var popupId = $popup.attr('class') || Math.random().toString(36);
        
        var observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                    var target = mutation.target;
                    var hasView = target.classList.contains('view');
                    var isTarget = target.classList.contains('boardHeightResize');
                    
                    if (isTarget) {
                        if (hasView) {
                            // 팝업이 열릴 때: 즉시 최대 높이 제한 (깜빡임 방지)
                            var windowHeight = $(window).innerHeight();
                            var maxHeight = windowHeight * 0.9;
                            $popup.css({
                                'max-height': maxHeight + 'px',
                                'overflow': 'hidden'
                            });
                            
                            // 팝업이 열릴 때: 슬라이드 초기화
                            initBoardSlideForPopup($popup);
                            
                            // 디바운싱으로 높이 조정 요청 (슬라이드 초기화 후 충분한 시간 대기)
                            if (debounceTimeout[popupId]) {
                                clearTimeout(debounceTimeout[popupId]);
                            }
                            
                            // 높이 조정 요청 (디바운싱으로 중복 실행 방지)
                            debounceTimeout[popupId] = setTimeout(function() {
                                // 슬라이드가 있는 경우 추가 대기
                                var $slide = $popup.find('.pbsSlide');
                                if ($slide.length > 0) {
                                    // 슬라이드 초기화 완료 후 높이 조정
                                    setTimeout(function() {
                                        // DOM 렌더링 완료를 기다린 후 높이 조정
                                        requestAnimationFrame(function() {
                                            requestAnimationFrame(function() {
                                                queuePopupHeightAdjust($popup);
                                                // 스크롤을 맨 위로 초기화
                                                var $bodyInner = $popup.find('.body-inner');
                                                if ($bodyInner.length) {
                                                    $bodyInner.scrollTop(0);
                                                }
                                                delete debounceTimeout[popupId];
                                            });
                                        });
                                    }, 200);
                                } else {
                                    queuePopupHeightAdjust($popup);
                                    // 스크롤을 맨 위로 초기화
                                    var $bodyInner = $popup.find('.body-inner');
                                    if ($bodyInner.length) {
                                        $bodyInner.scrollTop(0);
                                    }
                                    delete debounceTimeout[popupId];
                                }
                            }, 100);
                        } else {
                            // 팝업이 닫힐 때: 큐에서 제거 및 디바운싱 타이머 취소
                            removePopupFromQueue($popup);
                            
                            // 슬라이드 초기화 (첫 번째 아이템으로 리셋)
                            resetBoardSlideForPopup($popup);
                        }
                    }
                }
            });
        });
        
        observer.observe(this, {
            attributes: true,
            attributeFilter: ['class']
        });
    });
    
    // 윈도우 리사이즈 시 높이 재조정 (디바운싱 적용)
    $(window).on('resize', function() {
        if (resizeTimeout) {
            clearTimeout(resizeTimeout);
        }
        
        resizeTimeout = setTimeout(function() {
            $('.boardHeightResize.view').each(function() {
                queuePopupHeightAdjust($(this));
            });
        }, 200);
    });
});

// 팝업 높이 조정 함수 (외부 호출용 - 큐를 통해 처리)
function adjustPopupHeight($popup) {
    // 인자가 없으면 .boardHeightResize.view 찾기
    if (!$popup || !$popup.length) {
        $popup = $('.boardHeightResize.view').first();
    }
    
    if (!$popup || !$popup.length) return;
    
    // 큐를 통해 처리 (중복 실행 방지)
    queuePopupHeightAdjust($popup);
}

// 팝업 높이 조정 내부 함수 (실제 조정 로직)
function adjustPopupHeightInternal($popup, skipVisibility) {
    if (!$popup || !$popup.length) return;
    if (!$popup.hasClass('view') || !$popup.hasClass('boardHeightResize')) return;
    
    // skipVisibility가 undefined이면 false로 처리
    skipVisibility = skipVisibility === true;
    
    var $popupInner = $popup.find('.popup-inner');
    var $bodyInner = $popup.find('.body-inner');
    
    if (!$popupInner.length || !$bodyInner.length) return;
    
    // 브라우저 높이 가져오기
    var windowHeight = $(window).innerHeight();
    var maxHeight = windowHeight * 0.9; // 화면의 90%로 제한
    
    // 높이 측정 중에는 팝업을 숨겨서 깜빡임 방지 (visibility: hidden 사용하여 레이아웃은 유지)
    // 단, 슬라이드 전환 중(skipVisibility=true)에는 숨기지 않음
    var originalVisibility = $popup.css('visibility');
    var originalTransition = $popup.css('transition');
    var currentLeft = $popup.css('left');
    var currentTop = $popup.css('top');
    
    // transition과 visibility를 먼저 설정하여 움직임 방지
    // 슬라이드 전환 중이 아닐 때만 visibility를 숨김
    // originalVisibility가 빈 문자열이거나 'hidden'이면 'visible'로 설정
    var baseVisibility = (originalVisibility && originalVisibility !== 'hidden') ? originalVisibility : 'visible';
    var visibilityStyle = skipVisibility ? baseVisibility : 'hidden';
    
    $popup.css({
        'visibility': visibilityStyle,
        'transition': 'none',
        'left': currentLeft, // 현재 위치 유지
        'top': currentTop
    });
    
    // 먼저 높이 제한을 제거하고 컨텐츠 높이 측정
    $popup.css({
        'height': 'auto',
        'max-height': 'none'
    });
    
    $popupInner.css({
        'height': 'auto',
        'display': 'flex',
        'flex-direction': 'column'
    });
    
    $bodyInner.css({
        'height': 'auto',
        'overflow': 'visible'
    });
    
    // DOM 업데이트 완료를 기다린 후 높이 측정 및 위치 계산
    requestAnimationFrame(function() {
        requestAnimationFrame(function() {
            // 컨텐츠의 실제 높이 측정
            var contentHeight = $popup.outerHeight();
            
            // 최대 높이와 비교하여 적절한 높이 설정
            var finalHeight = Math.min(contentHeight, maxHeight);
            
            // 중앙 정렬 위치 계산
            var windowWidth = $(window).width();
            var windowHeight = $(window).height();
            var scrollLeft = $(window).scrollLeft();
            var scrollTop = $(window).scrollTop();
            var popupWidth = $popup.outerWidth();
            var leftPos = scrollLeft + (windowWidth - popupWidth) / 2;
            var topPos = scrollTop + (windowHeight - finalHeight) / 2;
            
            // 높이와 위치를 한 번에 설정 (깜빡임 완전 방지)
            // 슬라이드 전환 중이면 visibility는 그대로 유지, 아니면 visible로 복원
            var finalVisibility = skipVisibility ? visibilityStyle : 'visible';
            $popup.css({
                'height': finalHeight + 'px',
                'max-height': maxHeight + 'px',
                'left': leftPos + 'px',
                'top': topPos + 'px',
                'visibility': finalVisibility,
                'transition': originalTransition || '' // transition 복원
            });
            
            // popup-inner를 100% 높이로 설정
            $popupInner.css({ 
                'height': '100%',
                'display': 'flex',
                'flex-direction': 'column'
            });
            
            // body-inner는 항상 스크롤 가능하도록 설정
            $bodyInner.css({ 
                'height': '100%',
                'min-height': 0,
                'overflow-y': finalHeight < contentHeight ? 'auto' : 'hidden',
                'overflow-x': 'hidden'
            });
            
            // 스크롤을 맨 위로 초기화
            $bodyInner.scrollTop(0);
        });
    });
}

// 팝업 중앙 정렬 함수
function centerPopup($popup) {
    if (!$popup || !$popup.length) return;
    if (!$popup.hasClass('view')) return;
    
    // 중앙 정렬 중에는 transition을 일시적으로 비활성화하여 부드럽게 처리
    var originalTransition = $popup.css('transition');
    $popup.css('transition', 'none');
    
    var windowWidth = $(window).width();
    var windowHeight = $(window).height();
    var scrollLeft = $(window).scrollLeft();
    var scrollTop = $(window).scrollTop();
    
    var popupWidth = $popup.outerWidth();
    var popupHeight = $popup.outerHeight();
    
    var leftPos = scrollLeft + (windowWidth - popupWidth) / 2;
    var topPos = scrollTop + (windowHeight - popupHeight) / 2;
    
    // 위치를 한 번에 설정
    $popup.css({
        'left': leftPos + 'px',
        'top': topPos + 'px'
    });
    
    // transition 복원 (다음 프레임에서)
    requestAnimationFrame(function() {
        if (originalTransition && originalTransition !== 'none') {
            $popup.css('transition', originalTransition);
        } else {
            $popup.css('transition', '');
        }
    });
}

// 모든 슬라이드 초기화 (각 팝업별로 독립적으로)
function initAllBoardSlides() {
    $('.boardHeightResize, .boardDetailLayer').each(function() {
        var $popup = $(this);
        initBoardSlideForPopup($popup);
    });
}

// 특정 팝업의 슬라이드 초기화 (팝업이 닫힐 때 첫 번째 아이템으로 리셋)
function resetBoardSlideForPopup($popup) {
    if (!$popup || !$popup.length) return;
    
    // 해당 팝업 내부의 슬라이드만 찾기
    var $slide = $popup.find('.pbsSlide');
    if ($slide.length === 0) return;
    
    // 슬라이드 데이터 가져오기
    var slideData = $slide.data('slideData');
    if (!slideData) return;
    
    // currentIndex를 0으로 리셋
    slideData.currentIndex = 0;
    slideData.isAnimating = false;
    
    // 모든 아이템 숨기고 첫 번째 아이템만 표시
    var $items = slideData.$items;
    if ($items && $items.length > 0) {
        $items.each(function(index) {
            var $item = $(this);
            if (index === 0) {
                $item.addClass('active').show();
            } else {
                $item.removeClass('active').hide();
            }
        });
    }
    
    // 버튼 상태 업데이트
    var $prevBtn = slideData.$prevBtn;
    var $nextBtn = slideData.$nextBtn;
    if ($prevBtn && $nextBtn) {
        $prevBtn.addClass('disabled').removeClass('active');
        $prevBtn.find('button').prop('disabled', true);
        
        if (slideData.totalItems > 1) {
            $nextBtn.addClass('active').removeClass('disabled');
            $nextBtn.find('button').prop('disabled', false);
        } else {
            $nextBtn.addClass('disabled').removeClass('active');
            $nextBtn.find('button').prop('disabled', true);
        }
    }
    
    // 슬라이드 데이터 업데이트
    $slide.data('slideData', slideData);
}

// 특정 팝업의 슬라이드 초기화
function initBoardSlideForPopup($popup) {
    if (!$popup || !$popup.length) return;
    
    // 해당 팝업 내부의 슬라이드만 찾기
    var $slide = $popup.find('.pbsSlide');
    if ($slide.length === 0) return;
    
    // 이미 초기화되었는지 확인 (data 속성으로 체크)
    // 이미 초기화되어 있으면 currentIndex만 0으로 리셋
    if ($slide.data('slideInitialized')) {
        resetBoardSlideForPopup($popup);
        return;
    }
    
    var $items = $slide.find('.pbsSlideItem');
    if ($items.length === 0) return;
    
    // 해당 팝업 내부의 버튼만 찾기
    var $prevBtn = $popup.find('.pbsPrev');
    var $nextBtn = $popup.find('.pbsNext');
    if ($prevBtn.length === 0 || $nextBtn.length === 0) return;
    
    // 각 슬라이드별 독립적인 상태
    var slideData = {
        currentIndex: 0,
        totalItems: $items.length,
        isAnimating: false,
        $slide: $slide,
        $items: $items,
        $prevBtn: $prevBtn,
        $nextBtn: $nextBtn,
        $popup: $popup
    };
    
    // 슬라이드에 데이터 저장
    $slide.data('slideData', slideData);
    $slide.data('slideInitialized', true);
    
    // 기존 이벤트 리스너 제거 (해당 팝업의 버튼만)
    $prevBtn.off('click.boardSlide');
    $nextBtn.off('click.boardSlide');
    
    // 컨텐츠(이미지 포함) 로드 후 높이 조정
    function adjustHeightAfterContentLoad($popup, $item) {
        if (!$popup || !$popup.hasClass('view')) return;
        
        var $images = $item.find('img');
        var imagesToLoad = $images.length;
        var loadedImages = 0;
        var hasCalledAdjust = false;
        
    // 높이 조정 실행 함수 (중복 호출 방지)
    // 슬라이드 전환 중이므로 skipVisibility=true로 전달하여 깜빡임 방지
    function executeHeightAdjust() {
        if (hasCalledAdjust) return;
        if (!$popup || !$popup.hasClass('view')) return;
        hasCalledAdjust = true;
        
        // DOM 업데이트 완료를 기다린 후 높이 조정
        // 여러 번 requestAnimationFrame을 사용하여 확실하게 렌더링 완료 대기
        requestAnimationFrame(function() {
            requestAnimationFrame(function() {
                if ($popup.hasClass('boardHeightResize') && $popup.hasClass('view')) {
                    // 슬라이드 전환 중이므로 skipVisibility=true로 전달
                    queuePopupHeightAdjustWithFlag($popup, true);
                }
            });
        });
    }
        
        // 이미지가 없으면 DOM 렌더링 후 높이 조정
        // 텍스트나 다른 컨텐츠도 렌더링 시간이 필요하므로 충분히 대기
        if (imagesToLoad === 0) {
            // 컨텐츠 높이를 확인하여 확실하게 측정
            requestAnimationFrame(function() {
                requestAnimationFrame(function() {
                    setTimeout(function() {
                        // 아이템의 실제 높이를 확인
                        var itemHeight = $item.outerHeight();
                        if (itemHeight > 0 || !$popup.hasClass('view')) {
                            executeHeightAdjust();
                        } else {
                            // 높이가 0이면 추가 대기 후 재시도
                            setTimeout(function() {
                                executeHeightAdjust();
                            }, 200);
                        }
                    }, 150);
                });
            });
            return;
        }
        
        // 모든 이미지 로드 완료 대기
        var timeoutId = setTimeout(function() {
            // 타임아웃 시 강제로 높이 조정
            executeHeightAdjust();
        }, 2000);
        
        $images.each(function() {
            var $img = $(this);
            
            // 이미 로드된 이미지인지 확인
            if ($img[0].complete && $img[0].naturalHeight !== 0) {
                loadedImages++;
                checkAllImagesLoaded();
            } else {
                // 이미지 로드 이벤트 리스너
                $img.on('load.slideHeight', function() {
                    loadedImages++;
                    checkAllImagesLoaded();
                }).on('error.slideHeight', function() {
                    // 이미지 로드 실패해도 카운트
                    loadedImages++;
                    checkAllImagesLoaded();
                });
            }
        });
        
        function checkAllImagesLoaded() {
            if (loadedImages >= imagesToLoad) {
                clearTimeout(timeoutId);
                // 모든 이미지 로드 완료 후 DOM 렌더링 대기 후 높이 조정
                setTimeout(function() {
                    executeHeightAdjust();
                }, 200);
            }
        }
    }
    
    // 초기 설정: 첫 번째 아이템만 표시, 나머지는 숨김
    function initSlideItems() {
        $items.each(function(index) {
            var $item = $(this);
            if (index === slideData.currentIndex) {
                $item.addClass('active').show();
            } else {
                $item.removeClass('active').hide();
            }
        });
        updateButtonStates();
        
        // 초기화 후 높이 조정 (팝업이 열려있을 때만)
        if ($popup.hasClass('view')) {
            var $activeItem = $items.eq(slideData.currentIndex);
            if ($activeItem.length) {
                // 슬라이드 아이템 표시 후 컨텐츠가 완전히 렌더링될 때까지 충분히 대기
                // DOM 업데이트 완료를 기다린 후 높이 조정
                requestAnimationFrame(function() {
                    requestAnimationFrame(function() {
                        requestAnimationFrame(function() {
                            // 추가 대기 시간을 두어 컨텐츠가 완전히 렌더링되도록 함
                            setTimeout(function() {
                                if ($popup.hasClass('view') && $activeItem.is(':visible')) {
                                    // 컨텐츠 높이를 한 번 더 확인하여 확실하게 측정
                                    var itemHeight = $activeItem.outerHeight();
                                    if (itemHeight > 0) {
                                        adjustHeightAfterContentLoad($popup, $activeItem);
                                    } else {
                                        // 높이가 0이면 추가 대기 후 재시도
                                        setTimeout(function() {
                                            if ($popup.hasClass('view')) {
                                                adjustHeightAfterContentLoad($popup, $activeItem);
                                            }
                                        }, 200);
                                    }
                                }
                            }, 100);
                        });
                    });
                });
            }
        }
    }
    
    // 슬라이드 이동 함수
    function goToSlide(index) {
        if (index < 0 || index >= slideData.totalItems || slideData.isAnimating) return;
        if (index === slideData.currentIndex) return;
        
        slideData.isAnimating = true;
        var $currentItem = $items.eq(slideData.currentIndex);
        var $nextItem = $items.eq(index);
        
        // 현재 아이템 숨기기
        $currentItem.removeClass('active').fadeOut(300, function() {
            $(this).hide();
        });
        
        // 다음 아이템 표시
        $nextItem.hide().fadeIn(300, function() {
            $(this).addClass('active');
            slideData.isAnimating = false;
            
            // 슬라이드 전환 후 높이 재조정 (이미지 로드 대기)
            if ($popup.hasClass('view') && $popup.hasClass('boardHeightResize')) {
                adjustHeightAfterContentLoad($popup, $nextItem);
            }
        });
        
        slideData.currentIndex = index;
        updateButtonStates();
        
        // 스크롤을 최상단으로 이동 (해당 팝업 내부의 스크롤만)
        var $detailWrap = $popup.find('.popup-board-detail-wrap');
        if ($detailWrap.length) {
            $detailWrap.scrollTop(0);
        }
    }
    
    // 버튼 상태 업데이트
    function updateButtonStates() {
        // 이전 버튼
        if (slideData.currentIndex === 0) {
            $prevBtn.addClass('disabled').removeClass('active');
            $prevBtn.find('button').prop('disabled', true);
        } else {
            $prevBtn.addClass('active').removeClass('disabled');
            $prevBtn.find('button').prop('disabled', false);
        }
        
        // 다음 버튼
        if (slideData.currentIndex >= slideData.totalItems - 1) {
            $nextBtn.addClass('disabled').removeClass('active');
            $nextBtn.find('button').prop('disabled', true);
        } else {
            $nextBtn.addClass('active').removeClass('disabled');
            $nextBtn.find('button').prop('disabled', false);
        }
    }
    
    // 이전 버튼 클릭
    $prevBtn.on('click.boardSlide', function() {
        if ($(this).hasClass('disabled')) return;
        goToSlide(slideData.currentIndex - 1);
    });
    
    // 다음 버튼 클릭
    $nextBtn.on('click.boardSlide', function() {
        if ($(this).hasClass('disabled')) return;
        goToSlide(slideData.currentIndex + 1);
    });
    
    // 초기화 실행
    initSlideItems();
}

// 기존 호환성을 위한 함수 (deprecated - 각 팝업별로 초기화하도록 변경됨)
function initBoardSlide() {
    initAllBoardSlides();
}

// Summernote 에디터 초기화
function initSummernote() {
    $('#summernote').summernote({
        lang: 'ko-KR',
        height: 100,
        placeholder: '문의하실 내용을 입력해주세요.',
        defaultFontSize: '14',
        toolbar: [
            ['style', ['style']],
            ['font', ['bold', 'italic', 'underline', 'strikethrough', 'clear']],
            ['fontname', ['fontname']],
            ['fontsize', ['fontsize']],
            ['color', ['color']],
            ['para', ['ul', 'ol', 'paragraph']],
            ['table', ['table']],
            ['insert', ['link', 'picture', 'video']],
            ['view', ['fullscreen', 'codeview', 'help']]
        ],
        fontNames: ['Noto Sans KR', 'Arial', 'Arial Black', 'Comic Sans MS', 'Courier New', 'Helvetica', 'Impact', 'Tahoma', 'Times New Roman', 'Verdana'],
        fontSizes: ['8', '9', '10', '11', '12', '14', '16', '18', '20', '22', '24', '36', '48', '64', '82', '150']
    });
}

// 이미지 업로드 기능 초기화
function initImageUpload() {
    var uploadedImages = [];
    
    $('#imageUpload').on('change', function(e) {
        var files = e.target.files;
        
        if (files.length > 0) {
            Array.from(files).forEach(function(file) {
                if (file.type.startsWith('image/')) {
                    var reader = new FileReader();
                    
                    reader.onload = function(e) {
                        var imageData = {
                            file: file,
                            url: e.target.result,
                            id: Date.now() + Math.random()
                        };
                        
                        uploadedImages.push(imageData);
                        updateImageDisplay();
                        
                        // 이미지 추가 후 팝업 높이 재조정
                        setTimeout(function() {
                            if (typeof adjustPopupHeight === 'function') {
                                var $popup = $('.boardHeightResize.view').first();
                                if ($popup.length) {
                                    adjustPopupHeight($popup);
                                }
                            }
                        }, 100);
                    };
                    
                    reader.readAsDataURL(file);
                }
            });
            
            // input 초기화
            $(this).val('');
        }
    });
    
    function updateImageDisplay() {
        var $previewList = $('.image-preview-list');
        var $uploadLabel = $('#uploadLabel');
        
        // 기존 미리보기 제거
        $previewList.empty();
        
        // 첨부된 이미지 표시
        uploadedImages.forEach(function(imageData, index) {
            var $previewItem = $('<div class="image-preview-item"></div>');
            var $img = $('<img src="' + imageData.url + '" alt="미리보기">');
            var $removeBtn = $('<button type="button" class="image-preview-remove" data-id="' + imageData.id + '">' +
                '<svg width="16" height="16"><use href="#icon_x_thin"></use></svg>' +
                '</button>');
            
            $previewItem.append($img);
            $previewItem.append($removeBtn);
            $previewList.append($previewItem);
            
            // 삭제 버튼 이벤트
            $removeBtn.on('click', function(e) {
                e.stopPropagation();
                var imageId = $(this).data('id');
                uploadedImages = uploadedImages.filter(function(img) {
                    return img.id !== imageId;
                });
                updateImageDisplay();
                
                // 이미지 삭제 후 팝업 높이 재조정
                setTimeout(function() {
                    if (typeof adjustPopupHeight === 'function') {
                        var $popup = $('.boardHeightResize.view').first();
                        if ($popup.length) {
                            adjustPopupHeight($popup);
                        }
                    }
                }, 100);
            });
        });
        
        // 업로드 버튼은 항상 표시
        $uploadLabel.show();
    }
    
    // 초기화
    updateImageDisplay();
}

// 베팅 첨부 기능 초기화
function initBetAttachment() {
    // 선택완료 버튼 클릭 이벤트
    $(document).on('click', '.btnSelectComplete', function() {
        // qnaBetLayer 팝업 닫기
        popupModule.multiClose();
        
        // 첨부된 베팅 아이템 추가
        var $betUploadButton = $('.qnaWriteLayer .bet-upload-button');
        if ($betUploadButton.length) {
            // 첨부 아이템 HTML 생성
            var attachedItemHtml = '<div class="bet-attached-item">' +
                '<div class="bet-attached-icon">' +
                '<svg width="24" height="24"><use href="#icon_Fold"></use></svg>' +
                '</div>' +
                '<button type="button" class="bet-attached-remove">' +
                '<svg width="10" height="10"><use href="#icon_x_thin"></use></svg>' +
                '</button>' +
                '</div>';
            
            // + 버튼 앞에 첨부 아이템 추가 (항상 추가)
            $betUploadButton.prepend(attachedItemHtml);
        }
    });
    
    // 첨부된 베팅 아이템 삭제 버튼 클릭 이벤트
    $(document).on('click', '.bet-attached-remove', function() {
        $(this).closest('.bet-attached-item').remove();
    });
}

// 리플레이 링크 첨부 기능 초기화
function initReplayAttachment() {
    // 추가 버튼 클릭 이벤트
    $(document).on('click', '.addReplay', function() {
        var $input = $(this).closest('.popup-replay-link-wrap').find('input[type="text"]');
        var replayLink = $input.val().trim();
        
        // 입력값이 있으면
        if (replayLink) {
            // replayLinkLayer 팝업 닫기
            popupModule.multiClose();
            
            // 첨부된 리플레이 아이템 추가
            var $replayUploadButton = $('.qnaWriteLayer .replay-upload-button');
            if ($replayUploadButton.length) {
                // 첨부 아이템 HTML 생성
                var attachedItemHtml = '<div class="replay-attached-item">' +
                    '<div class="replay-attached-icon">' +
                    '<svg width="24" height="24"><use href="#icon_youtube"></use></svg>' +
                    '</div>' +
                    '<button type="button" class="replay-attached-remove">' +
                    '<svg width="10" height="10"><use href="#icon_x_thin"></use></svg>' +
                    '</button>' +
                    '</div>';
                
                // + 버튼 앞에 첨부 아이템 추가 (항상 추가)
                $replayUploadButton.prepend(attachedItemHtml);
            }
            
            // 입력 필드 초기화
            $input.val('');
        }
    });
    
    // 첨부된 리플레이 아이템 삭제 버튼 클릭 이벤트
    $(document).on('click', '.replay-attached-remove', function() {
        $(this).closest('.replay-attached-item').remove();
    });
}

// 공지사항 전체 탭 초기화 및 컨텐츠 합치기
function initNoticeAllTab() {
    var $noticeAll = $('#noticeAll');
    if (!$noticeAll.length) return;
    
    var $commonTab = $noticeAll.closest('.common-tab-cont').siblings('.common-tab').find('.commonTab');
    var $commonContTab = $noticeAll.closest('.commonContTab');
    
    if (!$commonTab.length || !$commonContTab.length) return;
    
    // 초기 로드 시 실행 (전체 탭이 기본 활성화되어 있음)
    setTimeout(function() {
        if ($noticeAll.is(':visible')) {
            updateNoticeAllContent();
        }
    }, 100);
    
    // 탭 버튼 클릭 이벤트 감지
    $commonTab.find('button').on('click.noticeAll', function() {
        var $clickedButton = $(this);
        var buttonIndex = $clickedButton.index();
        
        // 약간의 지연을 두어 tabMenu 플러그인이 먼저 실행되도록 함
        setTimeout(function() {
            // 클릭된 버튼이 "전체" 탭인지 확인 (첫 번째 버튼, index 0)
            if (buttonIndex === 0 && $noticeAll.is(':visible')) {
                updateNoticeAllContent();
            }
        }, 100);
    });
    
    // MutationObserver로 탭 영역 표시/숨김 감지 (더 안정적)
    var observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.type === 'attributes' && mutation.attributeName === 'style') {
                var $tabArea = $(mutation.target);
                // 전체 탭이 보이는지 확인
                if ($tabArea.attr('id') === 'noticeAll' && $tabArea.is(':visible')) {
                    updateNoticeAllContent();
                }
            }
        });
    });
    
    // noticeAll 영역 관찰
    observer.observe($noticeAll[0], {
        attributes: true,
        attributeFilter: ['style']
    });
}

// 전체 탭 컨텐츠 업데이트 함수
function updateNoticeAllContent() {
    var $noticeAll = $('#noticeAll');
    if (!$noticeAll.length) return;
    
    var $commonContTab = $noticeAll.closest('.commonContTab');
    var $allTbody = $noticeAll.find('tbody');
    
    if (!$allTbody.length) return;
    
    // 기존 내용 백업 (원본 데이터 유지)
    if (!$allTbody.data('originalContent')) {
        $allTbody.data('originalContent', $allTbody.html());
    }
    
    // 모든 탭 영역의 tbody 내용 수집
    var allRows = [];
    var $tabAreas = $commonContTab.find('.cont-tab-area');
    
    $tabAreas.each(function(index) {
        // 첫 번째는 전체 탭이므로 제외
        if (index === 0) return;
        
        var $tabArea = $(this);
        var $tbody = $tabArea.find('tbody');
        
        if ($tbody.length) {
            // 각 행을 복제하여 배열에 추가
            $tbody.find('tr').each(function() {
                var $row = $(this).clone(true); // 이벤트도 함께 복제
                allRows.push($row);
            });
        }
    });
    
    // 전체 탭의 tbody 비우기
    $allTbody.empty();
    
    // 수집한 모든 행을 순차적으로 추가하고 번호 재정렬
    allRows.forEach(function($row, index) {
        // 번호 업데이트 (1부터 시작)
        var newNumber = index + 1;
        var $firstTd = $row.find('td').first();
        var $numberSpan = $firstTd.find('span');
        
        if ($numberSpan.length) {
            $numberSpan.text(newNumber);
        } else {
            // span이 없으면 직접 텍스트 설정
            $firstTd.text(newNumber);
        }
        
        $allTbody.append($row);
    });
}
