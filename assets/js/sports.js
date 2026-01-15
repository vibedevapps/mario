$(document).ready(function() {
    // 함수 호출
    initSportsMenu(); // 스포츠 메뉴
    initSdTab(); // sd-tab 스크롤바
    initMatchOption(); // 배당 버튼
    initLeagueItem(); // 리그 아이템 토글
    initBetSlip(); // 테스트용 : 베팅카드 
    initStatSticsBarRatio(); // stat-stics 비율 기반 바 자동 계산
    initIncidentDropdown(); // 이벤트인시던트 드롭다운
    initTimelineIncident(); // 타임라인 인시던트 호버
    initMatchCardSelect(); // match-card 선택 기능
    initVolleyballScoreSlide(); // 배구 점수 테이블 슬라이드
    initVolleyballContentsSlide(); // 배구 컨텐츠 슬라이드
    initStatTabScroll(); // stat-tab 스크롤 기능
    initStatTabContentScroll(); // stat-tab-content 중첩 스크롤 충돌 방지
    initWidgetMore(); // 위젯 더보기/닫기 기능
});


// sd-tab 스크롤바 초기화
function initSdTab() {
    // 커스텀 스크롤바 업데이트
    function updateSdTabScrollbar() {
        const $tabList = $('.sd-tab-list');
        const $scrollbar = $('#sd-tab-scrollbar');
        
        if (!$tabList.length || !$scrollbar.length) {
            return;
        }
        
        const tabListElement = $tabList[0];
        if (!tabListElement) {
            return;
        }
        
        const scrollWidth = tabListElement.scrollWidth;
        const clientWidth = tabListElement.clientWidth;
        const scrollLeft = tabListElement.scrollLeft;
        
        // 스크롤이 필요 없는 경우
        if (scrollWidth <= clientWidth || scrollWidth === 0) {
            $scrollbar.hide();
            return;
        }
        
        // 스크롤바 표시
        $scrollbar.show();
        
        // 스크롤바 너비 계산
        const scrollbarWidth = $tabList.outerWidth();
        
        // 스크롤바 썸(thumb) 너비 계산 (컨텐츠의 80% 정도 길이)
        const thumbWidth = scrollbarWidth * 0.8;
        
        // 최대 스크롤 거리
        const maxScroll = scrollWidth - clientWidth;
        
        // 스크롤바 썸 위치 계산
        const thumbLeft = maxScroll > 0 ? (scrollLeft / maxScroll) * (scrollbarWidth - thumbWidth) : 0;
        
        // 스크롤바 위치 및 크기 설정
        $scrollbar.css({
            'width': thumbWidth + 'px',
            'left': thumbLeft + 'px',
            'display': 'block'
        });
    }
    
    // 스크롤바 드래그 기능
    let isDragging = false;
    let startX = 0;
    let startScrollLeft = 0;
    let scrollbarStartLeft = 0;
    
    $('#sd-tab-scrollbar').on('mousedown', function(e) {
        isDragging = true;
        startX = e.pageX;
        const $tabList = $('.sd-tab-list');
        const $scrollbar = $('#sd-tab-scrollbar');
        startScrollLeft = $tabList[0].scrollLeft;
        scrollbarStartLeft = parseInt($scrollbar.css('left')) || 0;
        e.preventDefault();
        e.stopPropagation();
        
        $(document).on('mousemove.sdtabscrollbar', function(e) {
            if (!isDragging) return;
            
            const $tabList = $('.sd-tab-list');
            const $scrollbar = $('#sd-tab-scrollbar');
            const tabListElement = $tabList[0];
            if (!tabListElement) return;
            
            const scrollWidth = tabListElement.scrollWidth;
            const clientWidth = tabListElement.clientWidth;
            const scrollbarWidth = $tabList.outerWidth();
            const scrollbarThumbWidth = $scrollbar.outerWidth();
            const maxScroll = scrollWidth - clientWidth;
            
            // 마우스 이동 거리 계산
            const deltaX = e.pageX - startX;
            
            // 스크롤바의 새로운 위치 계산
            const newScrollbarLeft = Math.max(0, Math.min(scrollbarWidth - scrollbarThumbWidth, scrollbarStartLeft + deltaX));
            
            // 스크롤바 위치를 먼저 업데이트 (즉시 반영)
            $scrollbar.css('left', newScrollbarLeft + 'px');
            
            // 스크롤 위치 계산 및 업데이트
            const scrollRatio = maxScroll / (scrollbarWidth - scrollbarThumbWidth);
            const newScrollLeft = newScrollbarLeft * scrollRatio;
            
            tabListElement.scrollLeft = Math.max(0, Math.min(maxScroll, newScrollLeft));
        });
        
        $(document).on('mouseup.sdtabscrollbar', function() {
            isDragging = false;
            $(document).off('mousemove.sdtabscrollbar mouseup.sdtabscrollbar');
            // 드래그 종료 후 정확한 위치로 재조정
            updateSdTabScrollbar();
        });
    });
    
    // 스크롤바 트랙 클릭 기능
    $('.sd-tab').on('click', function(e) {
        if ($(e.target).closest('#sd-tab-scrollbar').length || $(e.target).closest('.sd-tab-list').length) {
            return;
        }
        
        const $tabList = $('.sd-tab-list');
        const tabListElement = $tabList[0];
        if (!tabListElement) return;
        
        const scrollWidth = tabListElement.scrollWidth;
        const clientWidth = tabListElement.clientWidth;
        if (scrollWidth <= clientWidth) return;
        
        const $sdTab = $(this);
        const sdTabOffset = $sdTab.offset();
        const clickX = e.pageX - sdTabOffset.left;
        const scrollbarWidth = $tabList.outerWidth();
        const scrollRatio = clickX / scrollbarWidth;
        const maxScroll = scrollWidth - clientWidth;
        
        tabListElement.scrollLeft = scrollRatio * maxScroll;
        updateSdTabScrollbar();
    });
    
    // 스크롤 이벤트 리스너 (드래그 중이 아닐 때만 업데이트)
    $('.sd-tab-list').on('scroll', function() {
        if (!isDragging) {
            updateSdTabScrollbar();
        }
    });
    
    // 리사이즈 이벤트 리스너
    $(window).on('resize', function() {
        setTimeout(updateSdTabScrollbar, 100);
    });
    
    // 초기 업데이트
    setTimeout(updateSdTabScrollbar, 100);
    setTimeout(updateSdTabScrollbar, 300);
    setTimeout(updateSdTabScrollbar, 500);
}

// 배당 버튼 초기화
function initMatchOption() {
    // 배당 버튼 클릭 시 같은 그룹 내에서 on 클래스 단일 유지 및 토글
    $('.match-market.unlocked .match-option, .match-option-center.active').on('click', function() {
        var $group = $(this).closest('.match-market');
        var $clicked = $(this);
        var hasOn = $clicked.hasClass('on');
        
        // 같은 그룹 내의 모든 match-option과 match-option-center에서 on 클래스 제거
        $group.find('.match-option, .match-option-center').removeClass('on');
        
        // 클릭된 요소에 이미 on이 없었으면 추가 (토글)
        if (!hasOn) {
            $clicked.addClass('on');
        }
    });
}

// 리그 아이템 토글 초기화
function initLeagueItem() {
    // 초기 상태에서는 모든 카드 내용을 펼쳐준다
    $('.league-item').each(function() {
        var $item = $(this);
        var $card = $item.find('.match-card');
        if ($card.length) {
            $item.addClass('open');
            $card.show();
        }
    });

    // 타이틀 클릭 시 해당 카드만 토글 동작
    $('.league-item .league-title').on('click', function() {
        var $item = $(this).closest('.league-item');
        var $card = $item.find('.match-card');

        if (!$card.length) return;

        if ($item.hasClass('open')) {
            $item.removeClass('open');
            $card.slideUp(150);
        } else {
            $item.addClass('open');
            $card.slideDown(150);
        }
    });
    
    // 초기 상태에서는 모든 sd-detail 내용을 열어 둔다
    $('.sd-item').each(function() {
        var $item = $(this);
        var $detail = $item.find('.sd-detail');
        if ($detail.length) {
            $item.addClass('open');
            $detail.show();
        }
    });

    // sd-title 또는 sd-toggle 클릭 시 해당 sd-item의 sd-detail만 열고 닫기 토글 동작
    $('.sd-item .sd-title, .sd-item .sd-toggle').on('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        
        var $item = $(this).closest('.sd-item');
        var $detail = $item.find('.sd-detail');

        if (!$detail.length) return;

        if ($item.hasClass('open')) {
            $item.removeClass('open');
            $detail.slideUp(150);
        } else {
            $item.addClass('open');
            $detail.slideDown(150);
        }
    });

    // sd-betting-btn 클릭 시 같은 sd-detail-item 내에서만 on 클래스 단일 유지
    $('.sd-betting-btn').on('click', function() {
        var $detailItem = $(this).closest('.sd-detail-item');
        var $clicked = $(this);
        
        // 같은 sd-detail-item 내의 모든 sd-betting-btn에서 on 클래스 제거
        $detailItem.find('.sd-betting-btn').removeClass('on');
        
        // 클릭된 버튼에만 on 클래스 추가
        $clicked.addClass('on');
    });
}

// 테스트용 : 베팅카드 초기화
function initBetSlip() {
    // bet-slip-folder의 hide 클래스 업데이트 함수
    function updateBetSlipFolder() {
        var $hasShow = $('.betSlipItem.show');
        var $folder = $('.bet-slip-folder');
        var $folderEmpty = $('.bet-slip-folder-empty');
        
        if ($hasShow.length > 0) {
            $folder.addClass('hide');
            $folderEmpty.addClass('hide');
        } else {
            $folder.removeClass('hide');
            $folderEmpty.removeClass('hide');
        }
    }

    // match-option 클릭 시 betSlipItem 토글
    $(document).on('click', '.match-market.unlocked .testMatchOption', function() {
        var $betSlipItem = $('.betSlipItem');
        var hadShow = $betSlipItem.hasClass('show');
        var $clickedOption = $(this);
        
        // 인라인 style="display: none;" 제거 후 다음 프레임에서 show 클래스 추가
        if ($betSlipItem.attr('style') && $betSlipItem.attr('style').includes('display: none')) {
            $betSlipItem.removeAttr('style');
            // 다음 프레임에서 show 클래스 추가 (transition이 제대로 작동하도록)
            requestAnimationFrame(function() {
                requestAnimationFrame(function() {
                    $betSlipItem.addClass('show');
                    $clickedOption.addClass('on');
                    updateBetSlipFolder();
                });
            });
        } else {
            $betSlipItem.toggleClass('show');
            
            // show 클래스가 제거되면 (사라질 때) on 클래스도 제거
            if (hadShow && !$betSlipItem.hasClass('show')) {
                $clickedOption.removeClass('on');
            } else if (!$hadShow && $betSlipItem.hasClass('show')) {
                // show 클래스가 추가되면 on 클래스도 추가
                $clickedOption.addClass('on');
            }
            
            // 상태 업데이트
            updateBetSlipFolder();
        }
    });

    // betSlipClose 클릭 시 해당 betSlipItem 슬라이드 아웃 후 숨김 처리
    $(document).on('click', '.betSlipClose', function() {
        var $item = $(this).closest('.bet-slip-item.show');
        var $matchOption = $('.testMatchOption.on');
        
        // show 클래스 제거하여 슬라이드 아웃 애니메이션 시작
        if ($item.length) {
            $item.removeClass('show');
        }
        
        // 연결된 testMatchOption의 on 클래스도 제거
        if ($matchOption.length) {
            $matchOption.removeClass('on');
        }
        
        // updateBetSlipFolder 업데이트 (애니메이션 완료 후)
        setTimeout(function() {
            updateBetSlipFolder();
        }, 300);
    });
    
    // betChangeButton 클릭 시 betSlipChange 요소 삭제
    $(document).on('click', '.betChangeButton', function() {
        var $changeElement = $(this).closest('.betSlipChange, .bet-slip-change');
        if ($changeElement.length) {
            $changeElement.remove();
        }
    });
    
    // 초기 상태 업데이트
    updateBetSlipFolder();
}

// stat-stics 비율 기반 바 자동 계산 초기화
function initStatSticsBarRatio() {
    $('.stat-stics-bar-ratio').each(function() {
        var $ratioBar = $(this);
        var $leftValue = $ratioBar.find('.stat-stics-bar-ratio-left-value');
        var $rightValue = $ratioBar.find('.stat-stics-bar-ratio-right-value');
        var $leftBar = $ratioBar.find('.stat-stics-bar-ratio-bar-left');
        var $rightBar = $ratioBar.find('.stat-stics-bar-ratio-bar-right');
        
        // data-value 속성에서 값 가져오기 (없으면 텍스트에서 파싱)
        var leftValue = parseFloat($leftValue.data('value') || $leftValue.text().replace(/[^0-9.]/g, '')) || 0;
        var rightValue = parseFloat($rightValue.data('value') || $rightValue.text().replace(/[^0-9.]/g, '')) || 0;
        
        // 합계 계산
        var total = leftValue + rightValue;
        
        // 비율 계산 (0으로 나누기 방지)
        var leftPercent = total > 0 ? (leftValue / total) * 100 : (rightValue > 0 ? 0 : 50);
        var rightPercent = total > 0 ? (rightValue / total) * 100 : (leftValue > 0 ? 0 : 50);
        
        // width 스타일 적용
        $leftBar.css('width', leftPercent + '%');
        $rightBar.css('width', rightPercent + '%');
    });
}

// 이벤트인시던트 드롭다운 초기화
function initIncidentDropdown() {
    // .incDropdown 클릭 시 드롭다운 토글
    $('.incDropdown').on('click', function(e) {
        e.stopPropagation();
        var $filter = $(this).closest('.stat-incident-filter');
        var $icon = $(this).find('.icon');
        var isOpen = $filter.hasClass('show');
        
        if (isOpen) {
            $filter.removeClass('show');
            $icon.attr('data-lucide', 'chevron-down');
        } else {
            $filter.addClass('show');
            $icon.attr('data-lucide', 'chevron-up');
        }
        
        // Lucide 아이콘 재생성
        lucide.createIcons();
    });

    // 드롭다운 아이템 클릭 시 선택 및 닫기
    $('.statIcnItem').on('click', function(e) {
        e.stopPropagation();
        var $item = $(this);
        var $menu = $item.closest('.stat-incident-dropdown-menu');
        var $filter = $menu.closest('.stat-incident-filter');
        var $dropdown = $filter.find('.incDropdown');
        var $icon = $dropdown.find('.icon');
        
        // 활성화 상태 변경
        $menu.find('.statIcnItem').removeClass('active');
        $item.addClass('active');
        
        // 버튼 텍스트 업데이트 (아이콘이 있는 경우 제외)
        var selectedText = $item.find('span').last().text();
        if ($item.find('.icon').length === 0) {
            $dropdown.find('span').text(selectedText);
        }
        
        // 드롭다운 닫기
        $filter.removeClass('show');
        $icon.attr('data-lucide', 'chevron-down');
        lucide.createIcons();
    });

    // 외부 클릭 시 드롭다운 닫기
    $(document).on('click', function(e) {
        if (!$(e.target).closest('.stat-incident-filter').length) {
            $('.stat-incident-filter').each(function() {
                var $filter = $(this);
                var $icon = $filter.find('.incDropdown .icon');
                $filter.removeClass('show');
                $icon.attr('data-lucide', 'chevron-down');
                lucide.createIcons();
            });
        }
    });
}

// 타임라인 인시던트 호버 초기화
function initTimelineIncident() {
    // 초기 로드 시 50% 이상인 인시던트에 reversed 클래스 추가
    $('.stat-timeline-incident').each(function() {
        var $incident = $(this);
        var styleAttr = $incident.attr('style');
        
        if (styleAttr) {
            var match = styleAttr.match(/left:\s*([\d.]+)%/);
            if (match && match[1]) {
                var leftPercent = parseFloat(match[1]);
                if (leftPercent > 50) {
                    $incident.addClass('reversed');
                }
            }
        }
    });

    var hideTimeouts = {};
    
    function showIncidentGroup($incident) {
        var incidentId = $incident.attr('data-incident-id');
        if (!incidentId) {
            incidentId = 'incident_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            $incident.attr('data-incident-id', incidentId);
        }
        
        // 기존 타임아웃 클리어
        if (hideTimeouts[incidentId]) {
            clearTimeout(hideTimeouts[incidentId]);
            delete hideTimeouts[incidentId];
        }
        
        var $icon = $incident.find('.stiIcon');
        var $iconImg = $icon.find('img');
        var $group = $incident.find('.stiGroup');
        var $line = $incident.find('.stat-timeline-incident-line');
        
        // .stiIcon img 숨김
        $iconImg.css('display', 'none');
        
        // 같은 형제 요소인 .stiGroup과 .stat-timeline-incident-line 표시
        $group.css('display', 'flex');
        if ($line.length) {
            $line.css('display', 'block');
        }
    }
    
    function hideIncidentGroup($incident) {
        var incidentId = $incident.attr('data-incident-id');
        if (!incidentId) return;
        
        // 기존 타임아웃 클리어
        if (hideTimeouts[incidentId]) {
            clearTimeout(hideTimeouts[incidentId]);
        }
        
        // 약간의 지연 후 숨김 처리
        hideTimeouts[incidentId] = setTimeout(function() {
            var $icon = $incident.find('.stiIcon');
            var $iconImg = $icon.find('img');
            var $group = $incident.find('.stiGroup');
            var $line = $incident.find('.stat-timeline-incident-line');
            
            // .stiIcon img 다시 보이게
            $iconImg.css('display', 'block');
            
            // 형제 요소인 .stiGroup과 .stat-timeline-incident-line 숨김
            $group.css('display', 'none');
            if ($line.length) {
                $line.css('display', 'none');
            }
            
            delete hideTimeouts[incidentId];
        }, 200);
    }
    
    // .stiIcon에 마우스가 들어왔을 때
    $(document).on('mouseenter', '.stiIcon', function() {
        var $incident = $(this).closest('.stat-timeline-incident');
        showIncidentGroup($incident);
    });
    
    // .stat-timeline-incident-group에 마우스가 들어왔을 때
    $(document).on('mouseenter', '.stat-timeline-incident-group', function() {
        var $incident = $(this).closest('.stat-timeline-incident');
        showIncidentGroup($incident);
    });
    
    // .stat-timeline-incident에서 마우스가 나갔을 때
    $(document).on('mouseleave', '.stat-timeline-incident', function(e) {
        var $incident = $(this);
        var $relatedTarget = $(e.relatedTarget);
        
        // 마우스가 .stat-timeline-incident-group으로 이동한 경우는 무시
        if ($relatedTarget.closest('.stat-timeline-incident-group').length > 0) {
            return;
        }
        
        hideIncidentGroup($incident);
    });
    
    // .stat-timeline-incident-group에서 마우스가 나갔을 때
    $(document).on('mouseleave', '.stat-timeline-incident-group', function(e) {
        var $group = $(this);
        var $incident = $group.closest('.stat-timeline-incident');
        var $relatedTarget = $(e.relatedTarget);
        
        // 마우스가 .stat-timeline-incident 또는 .stiIcon으로 이동한 경우는 무시
        if ($relatedTarget.closest('.stat-timeline-incident').is($incident)) {
            return;
        }
        
        hideIncidentGroup($incident);
    });
}

// match-card 선택 기능 초기화
function initMatchCardSelect() {
    // .match-card 클릭 시
    $(document).on('click', '.match-card', function(e) {
        e.stopPropagation();
        var $clickedCard = $(this);
        
        // 다른 모든 .match-card에서 selected 클래스 제거
        $('.match-card').removeClass('selected');
        
        // 클릭한 .match-card에 selected 클래스 추가
        $clickedCard.addClass('selected');
    });
}

// 배구 점수 테이블 슬라이드 초기화
function initVolleyballScoreSlide() {
    $('.volleyballScoreWrapper').each(function() {
        var $wrapper = $(this);
        var $table = $wrapper.find('.volleyballScoreTable');
        var $prevBtn = $wrapper.find('.volleyballScorePrev');
        var $nextBtn = $wrapper.find('.volleyballScoreNext');
        var $tableWrapper = $wrapper.find('.volleyballScoreTableWrapper');
        
        if (!$table.length || !$prevBtn.length || !$nextBtn.length) {
            return;
        }
        
        var cellWidth = 0;
        var currentIndex = 0;
        var visibleCells = 0;
        var totalCells = 0;
        
        // 초기 설정
        function initSlide() {
            var $firstCell = $table.find('.volleyball-score-cell-set').first();
            if ($firstCell.length) {
                cellWidth = $firstCell.outerWidth(true);
            }
            
            // 보이는 셀 수 계산
            if ($tableWrapper.length) {
                var wrapperWidth = $tableWrapper.outerWidth();
                var teamCellWidth = $table.find('.volleyball-score-cell-team').first().outerWidth(true);
                var resultCellWidth = $table.find('.volleyball-score-cell-result').first().outerWidth(true);
                var availableWidth = wrapperWidth - teamCellWidth - resultCellWidth;
                visibleCells = Math.floor(availableWidth / cellWidth);
            } else {
                visibleCells = 4; // 기본값
            }
            
            // 전체 세트 셀 수
            totalCells = $table.find('.volleyball-score-cell-set').length;
            
            updateButtons();
        }
        
        // 버튼 상태 업데이트
        function updateButtons() {
            $prevBtn.prop('disabled', currentIndex === 0);
            $nextBtn.prop('disabled', currentIndex >= totalCells - visibleCells);
        }
        
        // 슬라이드 이동
        function slideTo(index) {
            var maxIndex = Math.max(0, totalCells - visibleCells);
            if (index < 0 || index > maxIndex) {
                return;
            }
            
            currentIndex = index;
            var translateX = -(cellWidth * currentIndex);
            $table.css('transform', 'translateX(' + translateX + 'px)');
            updateButtons();
        }
        
        // 이전 버튼 클릭
        $prevBtn.on('click', function() {
            if (currentIndex > 0) {
                slideTo(currentIndex - 1);
            }
        });
        
        // 다음 버튼 클릭
        $nextBtn.on('click', function() {
            var maxIndex = Math.max(0, totalCells - visibleCells);
            if (currentIndex < maxIndex) {
                slideTo(currentIndex + 1);
            }
        });
        
        // 초기화 실행 (약간의 딜레이를 주어 DOM이 완전히 렌더링된 후 실행)
        setTimeout(function() {
            initSlide();
        }, 100);
        
        // 리사이즈 시 재계산
        var resizeTimer;
        $(window).on('resize', function() {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(function() {
                initSlide();
                slideTo(currentIndex);
            }, 100);
        });
    });
}

// 배구 컨텐츠 슬라이드 초기화
function initVolleyballContentsSlide() {
    var ITEM_WIDTH = 40; // 각 아이템 너비 (px)
    var VISIBLE_ITEMS = 3; // 보이는 아이템 수
    
    $('.volleyball-contents').each(function() {
        var $contents = $(this);
        var $slide = $contents.find('.volleyball-contents-slide-inner');
        var $prevBtn = $contents.find('.volleyballScorePrev');
        var $nextBtn = $contents.find('.volleyballScoreNext');
        var $items = $slide.find('.volleyball-contents-item');
        
        if (!$slide.length || !$prevBtn.length || !$nextBtn.length || !$items.length) return;
        
        var totalItems = $items.length;
        
        // 아이템이 3개 이하면 네비게이션 버튼 숨김
        if (totalItems <= VISIBLE_ITEMS) {
            $prevBtn.hide();
            $nextBtn.hide();
            return;
        }
        
        var maxIndex = Math.max(0, totalItems - VISIBLE_ITEMS);
        var currentIndex = 0;
        
        // 버튼 상태 업데이트
        var updateButtons = function() {
            $prevBtn.prop('disabled', currentIndex === 0);
            $nextBtn.prop('disabled', currentIndex >= maxIndex);
        };
        
        // 슬라이드 이동
        var slideTo = function(index) {
            if (index < 0 || index > maxIndex) return;
            currentIndex = index;
            $slide.css('transform', 'translateX(' + (-ITEM_WIDTH * currentIndex) + 'px)');
            updateButtons();
        };
        
        // 이벤트 핸들러
        $prevBtn.on('click', function() { if (currentIndex > 0) slideTo(currentIndex - 1); });
        $nextBtn.on('click', function() { if (currentIndex < maxIndex) slideTo(currentIndex + 1); });
        
        // 초기화
        updateButtons();
        slideTo(0);
    });
}

// stat-tab 스크롤 기능 초기화
function initStatTabScroll() {
    $('.stat-tab').each(function() {
        var $tab = $(this);
        var $list = $tab.find('.stat-tab-list');
        var $prevBtn = $tab.find('.stat-btn-prev');
        var $nextBtn = $tab.find('.stat-btn-next');

        // 버튼 개수 체크하여 few-items 클래스 추가 (5개 이하)
        function checkFewItems() {
            var $buttons = $list.find('.stat-tab-btn').filter(function() {
                return $(this).css('display') !== 'none';
            });
            var buttonCount = $buttons.length;
            
            if (buttonCount <= 5) {
                $list.addClass('few-items');
                // few-items일 때는 스크롤 버튼 숨김
                $prevBtn.removeClass('show');
                $nextBtn.removeClass('show');
                // 동등 분배를 위해 width 제거하고 flex로 처리
                $buttons.css({
                    'width': '',
                    'min-width': ''
                });
            } else {
                $list.removeClass('few-items');
                // 6개 이상일 때는 가장 긴 텍스트 기준으로 너비 맞추기
                setButtonsWidth($buttons);
            }
        }
        
        // 6개 이상일 때 가장 긴 텍스트 기준으로 너비 맞추기 (컨테이너 너비 고려)
        function setButtonsWidth($buttons) {
            var buttonCount = $buttons.length;
            var containerWidth = $list[0].clientWidth;
            
            // 버튼 개수에 따른 최대 너비 계산 (컨테이너의 85% / 버튼 개수, 최소 98px)
            // 85%를 사용하여 스크롤 여유 공간 확보
            var maxAllowedWidth = Math.max(98, (containerWidth * 0.85) / buttonCount);
            
            var naturalMaxWidth = 0;
            
            // 모든 버튼의 너비를 auto로 설정하여 자연스러운 너비 측정
            $buttons.each(function() {
                $(this).css('width', 'auto');
            });
            
            // 각 버튼의 실제 너비를 측정하여 최대값 찾기
            $buttons.each(function() {
                var width = $(this).outerWidth();
                if (width > naturalMaxWidth) {
                    naturalMaxWidth = width;
                }
            });
            
            // 자연스러운 최대 너비와 허용된 최대 너비 중 작은 값 사용
            var finalWidth = Math.min(naturalMaxWidth, maxAllowedWidth);
            
            // 모든 버튼에 최종 너비 적용
            if (finalWidth > 0) {
                $buttons.css('width', finalWidth + 'px');
            }
        }
        // 초기 체크 (약간의 딜레이를 주어 DOM이 완전히 렌더링된 후 체크)
        setTimeout(function() {
            checkFewItems();
        }, 100);

        // 초기 상태 체크
        function checkScrollState() {
            // few-items일 때는 스크롤 체크하지 않음
            if ($list.hasClass('few-items')) {
                return;
            }

            var scrollWidth = $list[0].scrollWidth;
            var clientWidth = $list[0].clientWidth;
            var scrollLeft = $list[0].scrollLeft;
            var maxScroll = scrollWidth - clientWidth;

            // 스크롤할 내용이 없으면 모든 버튼 숨김
            if (scrollWidth <= clientWidth) {
                $prevBtn.removeClass('show');
                $nextBtn.removeClass('show');
                return;
            }
            
            // prev 버튼: 맨 앞이 아닐 때만 표시
            if (scrollLeft <= 0) {
                $prevBtn.removeClass('show');
            } else {
                $prevBtn.addClass('show');
            }

            // next 버튼: 맨 뒤가 아닐 때만 표시
            if (scrollLeft >= maxScroll - 1) { // 1px 여유
                $nextBtn.removeClass('show');
            } else {
                $nextBtn.addClass('show');
            }
        }

        // 초기 체크 (약간의 딜레이를 주어 DOM이 완전히 렌더링된 후 체크)
        setTimeout(function() {
            checkScrollState();
        }, 100);

        // 리사이즈 이벤트
        $(window).on('resize', function() {
            setTimeout(function() {
                checkFewItems();
                checkScrollState();
            }, 100);
        });

        // 스크롤 이벤트
        $list.on('scroll', function() {
            checkScrollState();
        });

        // 마우스 드래그 스크롤 기능
        var isDragging = false;
        var startX = 0;
        var scrollLeft = 0;
        var eventNamespace = '.statTabDrag' + $tab.index(); // 고유 네임스페이스

        $list.on('mousedown' + eventNamespace, function(e) {
            if ($(e.target).closest('.stat-btn').length) {
                return;
            }
            isDragging = true;
            $list.addClass('dragging');
            startX = e.pageX - $list.offset().left;
            scrollLeft = $list[0].scrollLeft;
        });

        $(document).on('mousemove' + eventNamespace, function(e) {
            if (!isDragging) return;
            e.preventDefault();
            var x = e.pageX - $list.offset().left;
            var walk = (x - startX) * 2; // 스크롤 속도 조절 (2배)
            $list[0].scrollLeft = scrollLeft - walk;
            checkScrollState();
        });

        $(document).on('mouseup' + eventNamespace + ' mouseleave' + eventNamespace, function() {
            if (isDragging) {
                isDragging = false;
                $list.removeClass('dragging');
            }
        });

        // 드래그 중일 때 텍스트 선택 방지
        $list.on('selectstart' + eventNamespace, function(e) {
            if (isDragging) {
                e.preventDefault();
            }
        });

        // prev 버튼 클릭
        $prevBtn.on('click', function() {
            if (!$(this).hasClass('show')) return;
            var scrollAmount = $list[0].clientWidth * 0.8; // 화면의 80%만큼 스크롤
            $list.animate({
                scrollLeft: '-=' + scrollAmount
            }, 300, function() {
                checkScrollState();
            });
        });

        // next 버튼 클릭
        $nextBtn.on('click', function() {
            if (!$(this).hasClass('show')) return;
            var scrollAmount = $list[0].clientWidth * 0.8; // 화면의 80%만큼 스크롤
            $list.animate({
                scrollLeft: '+=' + scrollAmount
            }, 300, function() {
                checkScrollState();
            });
        });
    });
}

// stat-tab-content 중첩 스크롤 충돌 방지 초기화
function initStatTabContentScroll() {
    // 중첩 스크롤 충돌 방지: 내부 스크롤 영역에서 스크롤할 때 외부 스크롤 전파 차단
    $('.stat-tab-content').on('wheel', function(e) {
        var $this = $(this);
        var scrollTop = this.scrollTop;
        var scrollHeight = this.scrollHeight;
        var height = $this.outerHeight();
        var deltaY = e.originalEvent.deltaY;
        
        // 위로 스크롤하는 경우
        if (deltaY < 0 && scrollTop === 0) {
            // 내부 스크롤이 맨 위에 있으면 외부 스크롤 허용
            return true;
        }
        
        // 아래로 스크롤하는 경우
        if (deltaY > 0 && scrollTop + height >= scrollHeight - 1) {
            // 내부 스크롤이 맨 아래에 있으면 외부 스크롤 허용
            return true;
        }
        
        // 내부 스크롤 영역에 스크롤 여유가 있으면 외부 스크롤 차단
        e.stopPropagation();
    });
}

// 위젯 더보기/닫기 기능 초기화
function initWidgetMore() {
    // btnWgtMore 클릭 시 showWgtMore에 show 클래스 추가
    $('.btnWgtMore').on('click', function() {
        $('.showWgtMore').addClass('show');
    });

    // statClose 클릭 시 showWgtMore에서 show 클래스 삭제
    $('.statClose').on('click', function() {
        $('.showWgtMore').removeClass('show');
    });
}
