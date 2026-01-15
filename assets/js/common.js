$(function () {
    $(".menuTab").tabMenu($(".contTab"));
    $(".sdTab").tabMenu($(".sdContTab"), {
        tabSelector: '.sd-tab-list > button'
    });
    $(".statTab").tabMenu($(".statContTab"));
    
    $(".commonTab").tabMenu($(".commonContTab"));

    initMatchSubTabs();
    
    // content-scroll-menu가 존재하면 initSportsMenu 호출
    if ($('.content-scroll-menu').length > 0) {
        initSportsMenu();
    }
    // 내부 탭 초기화 (statContentTab, statRankTab 등 - Tab으로 끝나는 클래스와 ContTab으로 끝나는 클래스 자동 매칭)
    var tabConfigs = [
        { tab: '.statContentTab', cont: '.statContentContTab' },
        { tab: '.statRankTab', cont: '.statRankContTab' }
    ];
    
    tabConfigs.forEach(function(config) {
        $(config.tab).each(function() {
            var $tabWrap = $(this);
            var $contWrap = $tabWrap.closest('.stat-tab-content').find(config.cont);
            if ($contWrap.length) {
                $tabWrap.tabMenu($contWrap, {
                    tabSelector: '> li'
                });
            }
        });
    });
    lucide.createIcons(); //Lucide Icons
    initialize();
    
    // .mainPage가 없는 페이지에서는 .left-cont-menu 숨기기
    initLeftContMenu();

    function initMatchSubTabs() {
        var $subTabWrap = $('.match-subtab-menu .matchSubTab');
        var $subContents = $('.matchSubContTab');

        if (!$subTabWrap.length || !$subContents.length) {
            return;
        }

        var activeIndex = 0;

        function updateSubTabs(index) {
            $subTabWrap.each(function() {
                var $items = $(this).children();
                $items.removeClass('active');
                $items.eq(index).addClass('active');
            });

            $subContents.each(function() {
                var $areas = $(this).children();
                $areas.hide().eq(index).show();
            });
        }

        $subTabWrap.each(function() {
            var $items = $(this).children();
            $items.eq(activeIndex).addClass('active');
            $items.on('focusin click', function(e) {
                e.preventDefault();
                var index = $(this).index();
                activeIndex = index;
                updateSubTabs(index);
            });
        });

        updateSubTabs(activeIndex);
    }

    function initialize() {

        mainHeaderFunc(); // left panel
        menuSportsToggle(); // left menu sports has sub menu

        setInputClear(); // input 
        selectChange(); // selectbox
        selectOptionToggle(); // select option toggle

    }
});

function toggleBodyOverflow(isHidden) {
    $('body').css('overflow', isHidden ? 'hidden' : '');
}

function togglePanel(panelSelector, overlaySelector, isActive) {
    $(panelSelector).toggleClass('active', isActive);
    $(overlaySelector).fadeToggle(isActive ? 'fast' : 'slow');
    toggleBodyOverflow(isActive);
}

function mainHeaderFunc() {
    $('.btnMainToggle, .panel-overlay').click(() => {
        const isActive = !$('.panel').hasClass('active');
        togglePanel('.panel', '.panel-overlay', isActive);

        // .btnMainToggle와 .sitePanel에 active 클래스 추가
        if (isActive) {
            $('.btnMainToggle').addClass('active');
            $('.sitePanel').addClass('active');
            // 패널이 열릴 때 모바일용 공지사항 롤링 초기화
            setTimeout(function() {
                initNoticeRolling();
            }, 100);
        } else {
            $('.btnMainToggle').removeClass('active');
            $('.sitePanel').removeClass('active');
        }
        // .my_panel 비활성화
        if ($('.my_panel').hasClass('active')) {
            toggleMyPanel(false);
        }
    });
}

// Input Clear
function setInputClear() {
    $('input').each(function () {
        const $ipt = $(this);
        const $clearIpt = $ipt.closest("label, div").find('button.inpClear');
        const $warningIpt = $ipt.closest("label, div").find('button.inpWarning');
        const $form = $ipt.closest('.form');
        const $asc = $form.find('.form-title .iAsc');
        
        // 비밀번호 필드인지 확인 (초기 type이 password이고 maxlength가 18인 경우)
        const isPasswordField = ($ipt.attr('type') === 'password' || $ipt.hasClass('password-field')) && $ipt.attr('maxlength') === '18';
        if (isPasswordField) {
            $ipt.data('is-password-field', true);
            
            // 비밀번호 필드 구분
            const formTitleText = $form.find('.form-title h3 span').first().text().trim();
            if (formTitleText === '비밀번호') {
                $ipt.data('is-password-main', true);
            } else if (formTitleText === '비밀번호확인' || formTitleText.includes('비밀번호확인')) {
                $ipt.data('is-password-confirm', true);
                // 첫 번째 비밀번호 필드를 찾아서 참조 저장
                $form.prevAll('.form').each(function() {
                    const $prevForm = $(this);
                    const $prevTitle = $prevForm.find('.form-title h3 span').first();
                    if ($prevTitle.text().trim() === '비밀번호') {
                        const $firstPasswordInput = $prevForm.find('input').first();
                        if ($firstPasswordInput.length) {
                            $ipt.data('first-password-input', $firstPasswordInput);
                        }
                        return false; // break
                    }
                });
            }
        }
        
        // Clear 버튼 클릭 이벤트 수정
        $clearIpt.click(() => {
            $ipt.val(''); // input 값 초기화
            $clearIpt.hide(); // clear 버튼 숨김
            $ipt.focus(); // input 포커스
        });

        // keyup 이벤트
        $ipt.keyup(function () {
            const hasValue = Boolean($(this).val());
            $clearIpt.toggle(hasValue); // input에 값이 있으면 clear 버튼 보이기
            $(this).closest("label, div").addClass('focus');
        });

        // blur 이벤트 - 입력 검증
        $ipt.on('blur', function() {
            const $input = $(this);
            const inputValue = $input.val().trim();
            const hasValue = inputValue.length > 0;
            const isRequired = $asc.length > 0; // 필수 항목인지 확인
            
            // .loginLayer 내부인지 확인
            const isInLoginLayer = $form.closest('.loginLayer').length > 0;
            
            // .loginLayer 내부가 아닐 때만 검증 진행
            if (isInLoginLayer) {
                return;
            }
            
            // 비밀번호 필드인지 확인 (6자 이상 18자 이하 조건 확인)
            const isPasswordValidation = $input.data('is-password-field') === true;

            // error, done 클래스 제거
            $form.removeClass('error done');

            // 필수 항목인 경우에만 검증
            if (isRequired) {
                if (!hasValue) {
                    // 입력하지 않았을 때 - error 클래스 추가, inpWarning 보이기
                    $form.addClass('error');
                    if ($warningIpt.length) {
                        $warningIpt.show();
                    }
                } else {
                    // 비밀번호 필드인 경우 길이 검증
                    if (isPasswordValidation) {
                        const isPasswordConfirm = $input.data('is-password-confirm') === true;
                        const passwordLength = inputValue.length;
                        
                        // 비밀번호 확인 필드인 경우 첫 번째 비밀번호와 비교
                        if (isPasswordConfirm) {
                            // 저장된 첫 번째 비밀번호 input 참조 가져오기
                            let $firstPasswordInput = $input.data('first-password-input');
                            
                            // 참조가 없으면 다시 찾기
                            if (!$firstPasswordInput || !$firstPasswordInput.length) {
                                $form.prevAll('.form').each(function() {
                                    const $prevForm = $(this);
                                    const $prevTitle = $prevForm.find('.form-title h3 span').first();
                                    if ($prevTitle.text().trim() === '비밀번호') {
                                        $firstPasswordInput = $prevForm.find('input').first();
                                        if ($firstPasswordInput.length) {
                                            $input.data('first-password-input', $firstPasswordInput);
                                        }
                                        return false; // break
                                    }
                                });
                            }
                            
                            // 첫 번째 비밀번호 값 가져오기
                            let firstPasswordValue = '';
                            if ($firstPasswordInput && $firstPasswordInput.length) {
                                firstPasswordValue = $firstPasswordInput.val().trim();
                            }
                            
                            // 길이 조건과 일치 여부 확인
                            if (passwordLength >= 6 && passwordLength <= 18 && inputValue === firstPasswordValue && firstPasswordValue.length > 0) {
                                // 조건에 맞을 때 - done 클래스 추가, inpWarning 숨기기
                                $form.addClass('done');
                                if ($warningIpt.length) {
                                    $warningIpt.hide();
                                }
                            } else {
                                // 조건에 맞지 않을 때 - error 클래스 추가, inpWarning 보이기
                                $form.addClass('error');
                                if ($warningIpt.length) {
                                    $warningIpt.show();
                                }
                            }
                        } else {
                            // 첫 번째 비밀번호 필드인 경우 길이만 검증
                            if (passwordLength >= 6 && passwordLength <= 18) {
                                // 조건에 맞을 때 - done 클래스 추가, inpWarning 숨기기
                                $form.addClass('done');
                                if ($warningIpt.length) {
                                    $warningIpt.hide();
                                }
                            } else {
                                // 조건에 맞지 않을 때 - error 클래스 추가, inpWarning 보이기
                                $form.addClass('error');
                                if ($warningIpt.length) {
                                    $warningIpt.show();
                                }
                            }
                        }
                    } else {
                        // 비밀번호 필드가 아닌 경우 - 기존 로직
                        $form.addClass('done');
                        if ($warningIpt.length) {
                            $warningIpt.hide();
                        }
                    }
                }
            } else {
                // 필수 항목이 아닌 경우
                if (hasValue) {
                    // 비밀번호 필드인 경우 길이 검증
                    if (isPasswordValidation) {
                        const passwordLength = inputValue.length;
                        if (passwordLength >= 6 && passwordLength <= 18) {
                            $form.addClass('done');
                        } else {
                            $form.addClass('error');
                        }
                    } else {
                        $form.addClass('done');
                    }
                }
                if ($warningIpt.length) {
                    $warningIpt.hide();
                }
            }
        });

        // input에 값 입력 시 검증
        $ipt.on('input', function() {
            const $input = $(this);
            const inputValue = $input.val().trim();
            
            // .loginLayer 내부인지 확인
            const isInLoginLayer = $form.closest('.loginLayer').length > 0;
            
            // .loginLayer 내부가 아닐 때만 검증 진행
            if (isInLoginLayer) {
                return;
            }
            
            // 비밀번호 필드인지 확인 (6자 이상 18자 이하 조건 확인)
            const isPasswordValidation = $input.data('is-password-field') === true;
            
            if (inputValue.length > 0) {
                // 비밀번호 필드인 경우 실시간 길이 검증
                if (isPasswordValidation) {
                    const isPasswordConfirm = $input.data('is-password-confirm') === true;
                    const passwordLength = inputValue.length;
                    
                    // 비밀번호 확인 필드인 경우 첫 번째 비밀번호와 비교
                    if (isPasswordConfirm) {
                        // 저장된 첫 번째 비밀번호 input 참조 가져오기
                        let $firstPasswordInput = $input.data('first-password-input');
                        
                        // 참조가 없으면 다시 찾기
                        if (!$firstPasswordInput || !$firstPasswordInput.length) {
                            $form.prevAll('.form').each(function() {
                                const $prevForm = $(this);
                                const $prevTitle = $prevForm.find('.form-title h3 span').first();
                                if ($prevTitle.text().trim() === '비밀번호') {
                                    $firstPasswordInput = $prevForm.find('input').first();
                                    if ($firstPasswordInput.length) {
                                        $input.data('first-password-input', $firstPasswordInput);
                                    }
                                    return false; // break
                                }
                            });
                        }
                        
                        // 첫 번째 비밀번호 값 가져오기
                        let firstPasswordValue = '';
                        if ($firstPasswordInput && $firstPasswordInput.length) {
                            firstPasswordValue = $firstPasswordInput.val().trim();
                        }
                        
                        // 길이 조건과 일치 여부 확인
                        if (passwordLength >= 6 && passwordLength <= 18 && inputValue === firstPasswordValue && firstPasswordValue.length > 0) {
                            // 조건에 맞을 때
                            $form.removeClass('error').addClass('done');
                            if ($warningIpt.length) {
                                $warningIpt.hide();
                            }
                        } else {
                            // 조건에 맞지 않을 때
                            $form.removeClass('done').addClass('error');
                            if ($warningIpt.length) {
                                $warningIpt.show();
                            }
                        }
                    } else {
                        // 첫 번째 비밀번호 필드인 경우 길이만 검증
                        if (passwordLength >= 6 && passwordLength <= 18) {
                            // 조건에 맞을 때
                            $form.removeClass('error').addClass('done');
                            if ($warningIpt.length) {
                                $warningIpt.hide();
                            }
                            
                            // 첫 번째 비밀번호가 변경되면 비밀번호 확인 필드도 재검증
                            const $confirmForm = $form.nextAll('.form').first();
                            const $confirmInput = $confirmForm.find('input').first();
                            if ($confirmInput && $confirmInput.data('is-password-confirm') === true) {
                                const confirmValue = $confirmInput.val().trim();
                                if (confirmValue.length > 0) {
                                    // 비밀번호 확인 필드에 값이 있으면 재검증
                                    $confirmInput.trigger('input');
                                }
                            }
                        } else {
                            // 조건에 맞지 않을 때
                            $form.removeClass('done').addClass('error');
                            if ($warningIpt.length) {
                                $warningIpt.show();
                            }
                        }
                    }
                } else {
                    // 비밀번호 필드가 아닌 경우 - 기존 로직
                    if ($warningIpt.length) {
                        $warningIpt.hide();
                    }
                    $form.removeClass('error');
                }
            } else {
                // 값이 없을 때
                $form.removeClass('error done');
                if ($warningIpt.length) {
                    $warningIpt.hide();
                }
            }
        });
    });

    $('textarea').keyup(function () {
        $(this).parent().addClass('focus');
    });

    $('.inpClear').click(function () {
        $(this).parent().removeClass('focus');
    });

    // 비밀번호 표시/숨김 기능
    // 이벤트 위임 방식으로 처리
    $(document).on('click', 'button.inpShow', function(e) {
        e.preventDefault();
        e.stopPropagation();
        
        const $showBtn = $(this);
        const $inputContainer = $showBtn.closest('.input');
        const $input = $inputContainer.find('input').first();
        const $hideBtn = $inputContainer.find('button.inpHide');
        
        if ($input.length === 0 || $input.attr('type') !== 'password') {
            return;
        }
        
        // 비밀번호 보이기
        $input.attr('type', 'text');
        if ($hideBtn.length) {
            $hideBtn.addClass('active');
        }
        $showBtn.addClass('hidden');
    });
    
    $(document).on('click', 'button.inpHide', function(e) {
        e.preventDefault();
        e.stopPropagation();
        
        const $hideBtn = $(this);
        const $inputContainer = $hideBtn.closest('.input');
        const $input = $inputContainer.find('input').first();
        const $showBtn = $inputContainer.find('button.inpShow');
        
        if ($input.length === 0 || $input.attr('type') !== 'text') {
            return;
        }
        
        // 비밀번호 숨기기
        $input.attr('type', 'password');
        if ($showBtn.length) {
            $showBtn.removeClass('hidden');
        }
        $hideBtn.removeClass('active');
    });
}

// select box
function selectChange() {
    var select = $('select.select');
    
	select.change(function(){
		var select_name = $(this).children('option:selected').text();
		$(this).siblings('label').text(select_name);
		$(this).siblings('label').addClass('on');
	});
}

// select option toggle
function selectOptionToggle() {
    // 초기 상태: 모든 selectOptionWrap 숨김
    $('.selectOptionWrap').hide();
    
    // .selectLabel input의 원래 placeholder 저장
    $('.selectLabel input').each(function() {
        const $input = $(this);
        const originalPlaceholder = $input.attr('placeholder') || '선택하기';
        $input.data('original-placeholder', originalPlaceholder);
    });
    
    // .selectLabel input focus 시 placeholder 변경
    $(document).on('focus', '.selectLabel input', function() {
        const $input = $(this);
        $input.attr('placeholder', '검색...');
    });
    
    // .selectLabel input blur 시 placeholder 원래대로
    $(document).on('blur', '.selectLabel input', function() {
        const $input = $(this);
        const originalPlaceholder = $input.data('original-placeholder') || '선택하기';
        $input.attr('placeholder', originalPlaceholder);
    });
    
    // .selectLabel 클릭 시 .selectOptionWrap 토글 및 .active 클래스 추가
    $(document).on('click', '.selectLabel', function(e) {
        e.stopPropagation();
        const $selectLabel = $(this);
        const $selectOptionWrap = $selectLabel.siblings('.selectOptionWrap');
        
        // 현재 상태 확인
        const isActive = $selectLabel.hasClass('active');
        
        // 모든 다른 selectLabel의 active 제거 및 optionWrap 숨기기
        $('.selectLabel').not($selectLabel).removeClass('active');
        $('.selectOptionWrap').not($selectOptionWrap).hide();
        
        // 현재 선택된 selectLabel 토글
        if (isActive) {
            $selectLabel.removeClass('active');
            $selectOptionWrap.hide();
        } else {
            $selectLabel.addClass('active');
            $selectOptionWrap.show();
        }
    });
    
    // .select-option 클릭 시 텍스트를 .selectLabel input의 value에 넣기
    $(document).on('click', '.select-option', function(e) {
        e.stopPropagation();
        const $option = $(this);
        const optionText = $option.text().trim();
        const $selectSearch = $option.closest('.select-search');
        const $selectLabel = $selectSearch.find('.selectLabel');
        const $input = $selectLabel.find('input');
        const $form = $selectSearch.closest('.form');
        
        // .loginLayer 내부인지 확인
        const isInLoginLayer = $form.closest('.loginLayer').length > 0;
        
        // input value에 텍스트 넣기
        $input.val(optionText);
        
        // form에 done 클래스 추가, error 클래스 제거 (.loginLayer 내부가 아닐 때만)
        if (optionText && !isInLoginLayer) {
            $form.removeClass('error').addClass('done');
        }
        
        // active 클래스 제거 및 optionWrap 숨기기
        $selectLabel.removeClass('active');
        $selectSearch.find('.selectOptionWrap').hide();
        
        // 선택된 옵션에 active 클래스 추가 (선택사항)
        $selectSearch.find('.select-option').removeClass('active');
        $option.addClass('active');
    });
    
    // .selectLabel input blur 이벤트 - 값 검증
    $(document).on('blur', '.selectLabel input', function() {
        const $input = $(this);
        const $form = $input.closest('.form');
        
        // .loginLayer 내부인지 확인
        const isInLoginLayer = $form.closest('.loginLayer').length > 0;
        
        // .loginLayer 내부가 아닐 때만 검증 진행
        if (isInLoginLayer) {
            return;
        }
        
        const inputValue = $input.val().trim();
        const hasValue = inputValue.length > 0;
        const $iAsc = $form.find('.form-title .iAsc');
        const isRequired = $iAsc.length > 0;
        
        if (hasValue) {
            // 값이 있으면 done 클래스 추가
            $form.removeClass('error').addClass('done');
        } else if (isRequired) {
            // 필수 항목이고 값이 없으면 error 클래스 추가
            $form.removeClass('done').addClass('error');
        } else {
            // 선택 항목이고 값이 없으면 클래스 제거
            $form.removeClass('error done');
        }
    });
    
    // .selectLabel input input 이벤트 - 입력 중 error 제거
    $(document).on('input', '.selectLabel input', function() {
        const $input = $(this);
        const $form = $input.closest('.form');
        
        // .loginLayer 내부인지 확인
        const isInLoginLayer = $form.closest('.loginLayer').length > 0;
        
        // .loginLayer 내부가 아닐 때만 검증 진행
        if (isInLoginLayer) {
            return;
        }
        
        const inputValue = $input.val().trim();
        
        if (inputValue.length > 0) {
            $form.removeClass('error');
        }
    });
    
    // 외부 클릭 시 닫기
    $(document).on('click', function(e) {
        if (!$(e.target).closest('.select-search').length) {
            $('.selectLabel').removeClass('active');
            $('.selectOptionWrap').hide();
        }
    });
}


function menuSportsToggle(){
    const menus = document.querySelectorAll('.menu-sports');
    if (!menus.length) {
        return;
    }

    menus.forEach((menu) => {
        setInitialSubMenuState(menu);

        menu.addEventListener('click', (event) => {
            const toggleButton = event.target.closest('.menu-toggle');
            if (toggleButton) {
                event.preventDefault();
                event.stopPropagation();

                const toggleItem = toggleButton.closest('.menu-sports-item');
                if (toggleItem) {
                    setActiveMenuItem(menu, toggleItem);
                }

                toggleMenuPanel(toggleButton);
                return;
            }

            const subMenuItem = event.target.closest('.menuSubSports li');
            if (subMenuItem && menu.contains(subMenuItem)) {
                const subLink = subMenuItem.querySelector('a');
                if (subLink && subLink.getAttribute('href') === '#') {
                    event.preventDefault();
                }
                activateSubMenuItem(subMenuItem);
            }

            const item = event.target.closest('.menu-sports-item');
            if (!item || !menu.contains(item)) {
                return;
            }

            const anchor = item.tagName === 'A' ? item : null;
            if (anchor && anchor.getAttribute('href') === '#') {
                event.preventDefault();
            }

            setActiveMenuItem(menu, item);
        });
    });

    function toggleMenuPanel(button){
        const expanded = button.getAttribute('aria-expanded') === 'true';
        const nextState = !expanded;
        button.setAttribute('aria-expanded', String(nextState));

        const iconUse = button.querySelector('use');
        if (iconUse) {
            iconUse.setAttribute('href', nextState ? '#icon_Minus_Circle' : '#icon_Plus_Circle');
        }

        const parentItem = button.closest('.menu-sports-item');
        const menu = button.closest('.menu-sports');

        if (nextState && menu) {
            menu.querySelectorAll('.menu-sports-item.has-sub.open').forEach((item) => {
                if (item === parentItem) {
                    return;
                }
                collapseSubMenuItem(item);
            });
        }

        if (parentItem) {
            parentItem.classList.toggle('open', nextState);
        }

        const controls = button.getAttribute('aria-controls');
        if (controls) {
            const target = document.getElementById(controls);
            if (target) {
                target.hidden = !nextState;
            }
        }
    }

    function collapseSubMenuItem(item){
        item.classList.remove('open');
        const toggleBtn = item.querySelector('.menu-toggle');
        if (toggleBtn) {
            toggleBtn.setAttribute('aria-expanded', 'false');
            const toggleIcon = toggleBtn.querySelector('use');
            if (toggleIcon) {
                toggleIcon.setAttribute('href', '#icon_Plus_Circle');
            }
            const controls = toggleBtn.getAttribute('aria-controls');
            if (controls) {
                const target = document.getElementById(controls);
                if (target) {
                    target.hidden = true;
                }
            }
        }
    }

    function setInitialSubMenuState(menu){
        const subMenus = menu.querySelectorAll('.menuSubSports');
        subMenus.forEach((subMenu) => {
            const items = Array.from(subMenu.querySelectorAll('li'));
            if (!items.length) {
                return;
            }
            items.forEach((item) => item.classList.remove('active'));
        });
    }

    function activateSubMenuItem(item){
        const subMenu = item.closest('.menuSubSports');
        if (!subMenu) {
            return;
        }
        subMenu.querySelectorAll('li.active').forEach((active) => {
            if (active !== item) {
                active.classList.remove('active');
            }
        });
        item.classList.add('active');
    }

    function setActiveMenuItem(menu, item){
        const items = menu.querySelectorAll('.menu-sports-item');
        items.forEach((menuItem) => {
            if (menuItem === item) {
                menuItem.classList.add('active');
                return;
            }

            if (menuItem.classList.contains('active')) {
                menuItem.classList.remove('active');
            }

            if (menuItem.classList.contains('has-sub') && menuItem.classList.contains('open')) {
                collapseSubMenuItem(menuItem);
            }
        });
    }
}

// tab
$.fn.tabMenu = function(cont, options){
    var settings = $.extend({
        index: 0,
        activeClass: 'active',
        tabSelector: null // 탭 선택자 (중첩 구조 지원)
    }, options);

    function activate($tabs, $contents, idx){
        $tabs.removeClass(settings.activeClass).eq(idx).addClass(settings.activeClass);
        $contents.hide().eq(idx).show();
    }

    return this.each(function(instanceIndex){
        var $tabWrap = $(this);
        var $tabs = settings.tabSelector ? $tabWrap.find(settings.tabSelector) : $tabWrap.children();
        var $contWrap = cont;

        if ($contWrap.length > 1) {
            $contWrap = $contWrap.eq(instanceIndex);
        }

        var $contents = $contWrap.children();
        if (!$tabs.length || !$contents.length) {
            return;
        }

        var defaultIndex = $tabWrap.data('tabDefaultIndex');
        var startIndex = typeof defaultIndex !== 'undefined' ? parseInt(defaultIndex, 10) : settings.index;
        startIndex = isNaN(startIndex) ? 0 : Math.max(0, Math.min(startIndex, $tabs.length - 1));

        activate($tabs, $contents, startIndex);

        $tabs.on('focusin click', function(e){
            e.preventDefault();
            var num = $(this).index();
            activate($tabs, $contents, num);
        });
    });
}

// Main Slider 초기화
function initMainSlider() {
    const mainSlider = document.querySelector('.main-slider');
    if (mainSlider) {

        function updateEffects(swiperInstance) {
            if (!swiperInstance || !swiperInstance.slides) {
                return;
            }

            const slides = Array.from(swiperInstance.slides);
            const activeIndex = swiperInstance.activeIndex;
            const activeSlide = slides[activeIndex];
            const effect = activeSlide ? activeSlide.getAttribute('data-effect') : null;

            slides.forEach((slide) => {
                if (slide && slide.classList) {
                    slide.classList.remove('slide-effect-fade', 'slide-effect-slide', 'slide-effect-zoom');
                }
            });

            if (activeSlide && effect) {
                activeSlide.classList.add('slide-effect-' + effect);

                if (effect === 'fade' && swiperInstance.wrapperEl) {
                    swiperInstance.wrapperEl.style.transform = 'translate3d(0px, 0, 0)';
                }
            }
        }

        const swiper = new Swiper('.main-slider', {
            slidesPerView: 1,
            spaceBetween: 0,
            loop: false,
            speed: 900,   // 영상처럼 더 자연스러운 속도로 조정
            allowTouchMove: true,
            effect: 'slide',
            autoplay: {
                delay: 4000,
                disableOnInteraction: false,
            },
            pagination: {
                el: '.swiper-pagination',
                clickable: true,
                type: 'bullets',
            },
            scrollbar: {
                el: '.swiper-scrollbar',
                draggable: true,
                hide: false,
            },
            on: {
                init: function() {
                    updateEffects(this);
                    setupInfiniteNavigation(this);
                },

                slideChangeTransitionStart: function() {
                    updateEffects(this);
                },

                // ✨ 영상 모션을 그대로 구현하는 핵심
                setTransition(swiper, speed) {
                    if (!swiper.wrapperEl) return;

                    swiper.wrapperEl.style.transitionDuration = speed + 'ms';

                    swiper.wrapperEl.style.transitionTimingFunction =
                        "cubic-bezier(0.22, 0.65, 0.18, 1)";
                }
            }
        });

        function setupInfiniteNavigation(swiperInstance) {
            const nextButton = document.querySelector('.main-slider .swiper-button-next');
            const prevButton = document.querySelector('.main-slider .swiper-button-prev');

            if (nextButton) {
                nextButton.addEventListener('click', function() {
                    if (swiperInstance.isEnd) {
                        swiperInstance.slideTo(0, 800);
                    } else {
                        swiperInstance.slideNext();
                    }
                });
            }

            if (prevButton) {
                prevButton.addEventListener('click', function() {
                    if (swiperInstance.isBeginning) {
                        swiperInstance.slideTo(swiperInstance.slides.length - 1, 800);
                    } else {
                        swiperInstance.slidePrev();
                    }
                });
            }
        }

        setTimeout(() => {
            updateEffects(swiper);
        }, 100);
    }
}

// DOM 로드 완료 후 실행
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        initMainSlider();
        initRollingList();
        initNoticeRolling();
        initNotificationScroll();
    });
} else {
    initMainSlider();
    initNotificationScroll();
    initRollingList();
    initNoticeRolling();
}

// 롤링 리스트 초기화
function initRollingList() {
    var rollingLists = document.querySelectorAll('.withdrawalsList');
    
    rollingLists.forEach(function(list) {
        var items = list.querySelectorAll('.board-item');
        
        // 아이템이 2개 이상일 때만 롤링 효과 적용
        if (items.length > 1) {
            // 아이템들을 복제하여 무한 루프 효과 생성
            items.forEach(function(item) {
                var clone = item.cloneNode(true);
                list.appendChild(clone);
            });
        }
    });
}

// 공지사항 롤링 초기화
function initNoticeRolling() {
    // 모바일에서는 보이는 요소만, PC에서는 모든 요소 처리
    var noticeFlows = document.querySelectorAll('.gnb-notice-flow');
    
    noticeFlows.forEach(function(noticeFlow) {
        // display: none인 요소는 스킵 (모바일에서 숨겨진 PC용 요소)
        var style = window.getComputedStyle(noticeFlow);
        if (style.display === 'none') {
            return;
        }
        
        var noticeWrap = noticeFlow.querySelector('.rolling-notice-wrap');
        if (!noticeWrap) {
            return;
        }
        
        // 이미 복제된 요소가 있는지 확인
        var hasCloned = noticeWrap.querySelector('.rolling-notice[data-cloned="true"]');
        if (hasCloned) {
            return; // 이미 초기화된 경우 스킵
        }
        
        var notices = noticeWrap.querySelectorAll('.rolling-notice:not([data-cloned="true"])');
        
        if (notices.length > 0) {
            // 모든 공지사항을 복제하여 무한 루프 효과 생성
            notices.forEach(function(notice) {
                var clone = notice.cloneNode(true);
                clone.setAttribute('data-cloned', 'true');
                noticeWrap.appendChild(clone);
            });
        }
    });
}

// content scroll menu 초기화 (카드 클릭, 펼치기/접기, 커스텀 스크롤바)
function initSportsMenu() {
    // 컨텐츠 overflow 체크 공통 함수
    function checkContentOverflowForMenu($cardList, $expandBtn) {
        if (!$cardList.length || !$cardList[0]) return;
        
        // 사용자가 수동으로 상태를 변경 중이면 체크하지 않음
        if ($cardList.data('userInteracting')) {
            return;
        }
        
        // 이미 체크 중이면 중복 실행 방지
        if ($cardList.data('checkingOverflow')) {
            return;
        }
        
        // 체크 중 플래그 설정
        $cardList.data('checkingOverflow', true);
        
        // 안전장치: 최대 2초 후에는 플래그를 강제로 해제
        var safetyTimeout = setTimeout(function() {
            $cardList.data('checkingOverflow', false);
        }, 2000);
        
        // requestAnimationFrame을 사용하여 브라우저 렌더링 사이클에 맞춤
        requestAnimationFrame(function() {
            try {
                // 버튼이 숨겨진 상태여도 체크 가능하도록 임시로 표시 (측정용)
                var wasHidden = $expandBtn.is(':hidden');
                if (wasHidden) {
                    $expandBtn.css({
                        'visibility': 'hidden',
                        'position': 'absolute',
                        'opacity': '0'
                    }).show();
                }
                
                // 현재 상태 저장
                var wasExpended = $cardList.hasClass('expended');
                var wasFewItems = $cardList.hasClass('few-items');
                var wasCollapsed = $cardList.hasClass('collapsed');
                
                // expended 상태일 때는 그대로 측정 (collapsed로 변경하지 않음)
                // collapsed 상태로만 변경하여 측정
                if (!wasExpended) {
                    $cardList.removeClass('few-items').addClass('collapsed');
                } else {
                    // expended 상태일 때는 few-items만 제거
                    $cardList.removeClass('few-items');
                }
                
                // 레이아웃이 안정화될 때까지 대기
                setTimeout(function() {
                    try {
                        if (!$cardList.length || !$cardList[0]) {
                            clearTimeout(safetyTimeout);
                            $cardList.data('checkingOverflow', false);
                            return;
                        }
                        
                        var scrollWidth = $cardList[0].scrollWidth; // 실제 컨텐츠 너비
                        var clientWidth = $cardList[0].clientWidth; // 보이는 영역 너비
                        
                        // 현재 상태 확인
                        var needsFewItems = scrollWidth <= clientWidth;
                        var currentlyFewItems = wasFewItems;
                        
                        // 상태가 실제로 변경될 때만 DOM 조작
                        if (needsFewItems !== currentlyFewItems) {
                            if (needsFewItems) {
                                // 컨텐츠가 영역을 벗어나지 않으면 expandbtn 숨기기
                                $cardList.addClass('few-items');
                                $expandBtn.hide();
                                // expended 상태였다면 collapsed로 변경
                                if (wasExpended) {
                                    $cardList.removeClass('expended').addClass('collapsed');
                                }
                            } else {
                                // 컨텐츠가 영역을 벗어나면 expandbtn 표시
                                $cardList.removeClass('few-items');
                                $expandBtn.show();
                                if (wasHidden) {
                                    $expandBtn.css({
                                        'visibility': '',
                                        'position': '',
                                        'opacity': ''
                                    });
                                }
                            }
                        } else if (wasHidden && !needsFewItems) {
                            // 상태는 같지만 버튼이 숨겨져 있었던 경우 복원
                            $expandBtn.css({
                                'visibility': '',
                                'position': '',
                                'opacity': ''
                            });
                        }
                        
                        // 원래 상태 복원 (expended였고 few-items가 아니면 expended 유지)
                        if (!wasExpended) {
                            $cardList.removeClass('collapsed');
                        } else if (!needsFewItems) {
                            // expended 상태였고 few-items가 아니면 expended 유지
                            $cardList.removeClass('collapsed').addClass('expended');
                        } else {
                            // expended 상태였지만 few-items가 되면 collapsed로
                            $cardList.removeClass('collapsed');
                        }
                    } catch (e) {
                        console.error('Error in overflow check:', e);
                    } finally {
                        // 체크 완료 플래그 해제 (항상 실행)
                        clearTimeout(safetyTimeout);
                        $cardList.data('checkingOverflow', false);
                    }
                }, 50);
            } catch (e) {
                console.error('Error in overflow check setup:', e);
                clearTimeout(safetyTimeout);
                $cardList.data('checkingOverflow', false);
            }
        });
    }
    
    // 각 content-scroll-menu에 대해 개별적으로 처리
    $('.content-scroll-menu').each(function() {
        var $scrollMenu = $(this);
        var $cardList = $scrollMenu.find('.csm-list');
        var $expandBtn = $scrollMenu.find('.expand-collapse-button');
        
        if (!$cardList.length) return;
        
        // 초기 체크 (한 번만 실행, 정확하게 측정)
        var initialCheckDone = false;
        var initialCheckResult = null; // 초기 체크 결과 저장
        
        function doInitialCheck() {
            if (initialCheckDone) return;
            if ($cardList.data('checkingOverflow') || $cardList.data('userInteracting')) {
                setTimeout(doInitialCheck, 100);
                return;
            }
            
            initialCheckDone = true;
            $cardList.data('checkingOverflow', true);
            
            var wasExpended = $cardList.hasClass('expended');
            var wasFewItems = $cardList.hasClass('few-items');
            
            // requestAnimationFrame으로 다음 프레임에서 측정
            requestAnimationFrame(function() {
                setTimeout(function() {
                    // collapsed 상태로 임시 설정하여 정확히 측정
                    if (!wasExpended) {
                        $cardList.removeClass('few-items').addClass('collapsed');
                    } else {
                        $cardList.removeClass('few-items');
                    }
                    
                    // 레이아웃 안정화 대기 (더 긴 시간)
                    setTimeout(function() {
                        var scrollWidth = $cardList[0].scrollWidth;
                        var clientWidth = $cardList[0].clientWidth;
                        var needsFewItems = scrollWidth <= clientWidth;
                        
                        // 초기 체크 결과 저장 및 시간 기록
                        initialCheckResult = needsFewItems;
                        $cardList.data('initialCheckTime', Date.now());
                        
                        // 상태 적용 (한 번만, 확실하게)
                        if (needsFewItems) {
                            $cardList.addClass('few-items');
                            $expandBtn.hide();
                            if (wasExpended) {
                                $cardList.removeClass('expended').addClass('collapsed');
                            }
                        } else {
                            $cardList.removeClass('few-items');
                            $expandBtn.show();
                        }
                        
                        // collapsed 제거
                        if (!wasExpended) {
                            $cardList.removeClass('collapsed');
                        } else if (!needsFewItems) {
                            $cardList.removeClass('collapsed').addClass('expended');
                        } else {
                            $cardList.removeClass('collapsed');
                        }
                        
                        // 체크 완료 플래그 해제
                        $cardList.data('checkingOverflow', false);
                    }, 100);
                }, 20);
            });
        }
        
        // 페이지 로드 완료 후 초기 체크 실행 (한 번만)
        // DOMContentLoaded에서 먼저 빠르게 체크
        $(document).ready(function() {
            setTimeout(doInitialCheck, 150);
        });
        
        // load 이벤트에서도 체크 (DOMContentLoaded가 실행되지 않은 경우 대비)
        $(window).on('load', function() {
            if (!initialCheckDone) {
                setTimeout(doInitialCheck, 150);
            }
        });
        
        // ResizeObserver를 사용하여 정확한 크기 변경 감지 (지원되는 경우)
        if (window.ResizeObserver) {
            var resizeObserver = new ResizeObserver(function(entries) {
                // expended 상태일 때는 overflow 체크 스킵 (사용자가 펼친 상태 유지)
                if ($cardList.hasClass('expended')) {
                    return;
                }
                
                // 초기 체크 후 0.5초 이내에는 스킵 (초기 체크 결과 유지, 하지만 너무 길지 않게)
                var initialCheckTime = $cardList.data('initialCheckTime');
                if (initialCheckTime && Date.now() - initialCheckTime < 500) {
                    return;
                }
                
                // 디바운싱을 위한 타이머
                clearTimeout($scrollMenu.data('resizeTimer'));
                var timer = setTimeout(function() {
                    // 이미 체크 중이면 조금 더 기다렸다가 다시 시도
                    if ($cardList.data('checkingOverflow') || $cardList.data('userInteracting')) {
                        // 체크가 너무 오래 걸리면 강제로 재시도
                        setTimeout(function() {
                            if (!$cardList.data('userInteracting')) {
                                checkContentOverflowForMenu($cardList, $expandBtn);
                            }
                        }, 500);
                        return;
                    }
                    checkContentOverflowForMenu($cardList, $expandBtn);
                }, 200);
                $scrollMenu.data('resizeTimer', timer);
            });
            
            // content-scroll-menu만 관찰 (중복 관찰 방지)
            resizeObserver.observe($scrollMenu[0]);
            
            // 메모리 누수 방지를 위해 저장
            $scrollMenu.data('resizeObserver', resizeObserver);
        }
    });
    
    // 리사이즈 이벤트 핸들러 (ResizeObserver가 없거나 실패한 경우를 위한 백업)
    var resizeTimer;
    var isResizing = false;
    $(window).off('resize.sportsMenuOverflow').on('resize.sportsMenuOverflow', function() {
        // 디바운싱: 리사이즈가 끝날 때까지 대기 (더 긴 시간)
        clearTimeout(resizeTimer);
        isResizing = true;
        
        resizeTimer = setTimeout(function() {
            isResizing = false;
            $('.content-scroll-menu').each(function() {
                var $scrollMenu = $(this);
                var $cardList = $scrollMenu.find('.csm-list');
                var $expandBtn = $scrollMenu.find('.expand-collapse-button');
                
                if (!$cardList.length) return;
                
                // expended 상태일 때는 overflow 체크 스킵 (사용자가 펼친 상태 유지)
                if ($cardList.hasClass('expended')) {
                    return;
                }
                
                // ResizeObserver가 있으면 스킵 (중복 방지)
                if (window.ResizeObserver && $scrollMenu.data('resizeObserver')) {
                    return;
                }
                
                // 초기 체크 후 0.5초 이내에는 스킵 (초기 체크 결과 유지, 하지만 너무 길지 않게)
                var initialCheckTime = $cardList.data('initialCheckTime');
                if (initialCheckTime && Date.now() - initialCheckTime < 500) {
                    return;
                }
                
                // 이미 체크 중이거나 사용자 상호작용 중이면 스킵
                if (!$cardList.data('checkingOverflow') && !$cardList.data('userInteracting')) {
                    checkContentOverflowForMenu($cardList, $expandBtn);
                }
            });
        }, 300);
    });
    
    // 미디어 쿼리 변경 감지 (PC ↔ 모바일 전환 시 - 추가 안전장치)
    var mobileMediaQuery = window.matchMedia('(max-width: 767px)');
    var checkOverflowOnMediaChange = function() {
        // 미디어 쿼리 변경 시 모든 메뉴의 overflow 상태 재확인
        setTimeout(function() {
            $('.content-scroll-menu').each(function() {
                var $scrollMenu = $(this);
                var $cardList = $scrollMenu.find('.csm-list');
                var $expandBtn = $scrollMenu.find('.expand-collapse-button');
                
                if (!$cardList.length) return;
                
                checkContentOverflowForMenu($cardList, $expandBtn);
            });
        }, 200);
    };
    
    // 미디어 쿼리 변경 이벤트 리스너 등록
    if (mobileMediaQuery.addEventListener) {
        mobileMediaQuery.addEventListener('change', checkOverflowOnMediaChange);
    } else {
        // 구형 브라우저 지원
        mobileMediaQuery.addListener(checkOverflowOnMediaChange);
    }
    
    // 카드 클릭시 active 클래스 추가/제거
    $('.csm-list .csm-menu').on('click', function() {
        $('.csm-list .csm-menu').removeClass('active');
        $(this).addClass('active');
    });

    // 메뉴 expandbtn 클릭시 펼치기/접기 토글 (컨텐츠가 영역을 벗어날 때만 작동)
    $(document).off('click', '.expandbtn, .expandbtn button').on('click', '.expandbtn, .expandbtn button', function(e) {
        e.stopPropagation();
        
        // 클릭된 expandbtn이 속한 content-scroll-menu 내부의 csm-list를 찾기
        var $expandBtn = $(this).closest('.expandbtn');
        var $scrollMenu = $expandBtn.closest('.content-scroll-menu');
        var $cardList = $scrollMenu.find('.csm-list');
        var $scrollbar = $scrollMenu.find('#scrollbar');
        
        if (!$cardList.length) {
            $cardList = $('.csm-list'); // fallback
            $scrollbar = $('#scrollbar');
        }
        
        if ($cardList.hasClass('few-items')) {
            return; // 컨텐츠가 영역을 벗어나지 않으면 토글 비활성화
        }
        
        // 사용자 상호작용 중 플래그 설정 (overflow 체크 방지)
        $cardList.data('userInteracting', true);
        
        // 기존 타이머 취소
        clearTimeout($scrollMenu.data('resizeTimer'));
        $cardList.data('checkingOverflow', false);
        
        if ($cardList.hasClass('collapsed')) {
            $cardList.removeClass('collapsed').addClass('expended');
            setTimeout(function() {
                updateScrollbar($cardList, $scrollbar);
                // 사용자 상호작용 완료 후 플래그 해제 (충분한 시간 후)
                setTimeout(function() {
                    $cardList.data('userInteracting', false);
                }, 500);
            }, 0);
        } else if ($cardList.hasClass('expended')) {
            $cardList.removeClass('expended').addClass('collapsed');
            setTimeout(function() {
                updateScrollbar($cardList, $scrollbar);
                // 사용자 상호작용 완료 후 플래그 해제 (충분한 시간 후)
                setTimeout(function() {
                    $cardList.data('userInteracting', false);
                }, 500);
            }, 0);
        } else {
            // 초기 상태에서 첫 클릭 시 expended 상태로
            $cardList.addClass('expended');
            setTimeout(function() {
                updateScrollbar($cardList, $scrollbar);
                // 사용자 상호작용 완료 후 플래그 해제 (충분한 시간 후)
                setTimeout(function() {
                    $cardList.data('userInteracting', false);
                }, 500);
            }, 0);
        }
    });

    // 커스텀 스크롤바 업데이트
    function updateScrollbar($cardListParam, $scrollbarParam) {
        const $cardList = $cardListParam || $('.csm-list');
        const $scrollbar = $scrollbarParam || $('#scrollbar');
        
        if (!$cardList.length || !$scrollbar.length) {
            return;
        }
        
        // 8개 이하면 스크롤바 숨김
        if ($cardList.hasClass('few-items')) {
            $scrollbar.hide();
            return;
        }
        
        if ($cardList.hasClass('expended')) {
            $scrollbar.hide();
            return;
        }
        
        const cardListElement = $cardList[0];
        if (!cardListElement) {
            return;
        }
        
        const scrollWidth = cardListElement.scrollWidth;
        const clientWidth = cardListElement.clientWidth;
        const scrollLeft = cardListElement.scrollLeft;
        
        // 스크롤이 필요 없는 경우
        if (scrollWidth <= clientWidth || scrollWidth === 0) {
            $scrollbar.hide();
            return;
        }
        
        // 스크롤바 표시
        $scrollbar.show();
        
        // 스크롤바 너비 계산 (카드 리스트의 실제 너비)
        const scrollbarWidth = $cardList.outerWidth();
        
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
    
    $('#scrollbar').on('mousedown', function(e) {
        isDragging = true;
        startX = e.pageX;
        const $cardList = $('.csm-list');
        const $scrollbar = $('#scrollbar');
        startScrollLeft = $cardList[0].scrollLeft;
        scrollbarStartLeft = parseInt($scrollbar.css('left')) || 0;
        e.preventDefault();
        e.stopPropagation();
        
        $(document).on('mousemove.scrollbar', function(e) {
            if (!isDragging) return;
            
            const $cardList = $('.csm-list');
            const $scrollbar = $('#scrollbar');
            const cardListElement = $cardList[0];
            if (!cardListElement) return;
            
            const scrollWidth = cardListElement.scrollWidth;
            const clientWidth = cardListElement.clientWidth;
            const scrollbarWidth = $cardList.outerWidth();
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
            
            cardListElement.scrollLeft = Math.max(0, Math.min(maxScroll, newScrollLeft));
        });
        
        $(document).on('mouseup.scrollbar', function() {
            isDragging = false;
            $(document).off('mousemove.scrollbar mouseup.scrollbar');
            // 드래그 종료 후 정확한 위치로 재조정
            updateScrollbar();
        });
    });
    
    // 스크롤바 트랙 클릭 기능 (스크롤바 외부 영역 클릭 시 해당 위치로 이동)
    $('.content-scroll-menu').on('click', function(e) {
        if ($(e.target).closest('#scrollbar').length || $(e.target).closest('.csm-list').length) {
            return;
        }
        
        const $cardList = $('.csm-list');
        if ($cardList.hasClass('expended')) return;
        
        const cardListElement = $cardList[0];
        if (!cardListElement) return;
        
        const scrollWidth = cardListElement.scrollWidth;
        const clientWidth = cardListElement.clientWidth;
        if (scrollWidth <= clientWidth) return;
        
        const $minigame = $(this);
        const minigameOffset = $minigame.offset();
        const clickX = e.pageX - minigameOffset.left;
        const scrollbarWidth = $cardList.outerWidth();
        const scrollRatio = clickX / scrollbarWidth;
        const maxScroll = scrollWidth - clientWidth;
        
        cardListElement.scrollLeft = scrollRatio * maxScroll;
        updateScrollbar();
    });
    
    // 스크롤 이벤트 리스너 (드래그 중이 아닐 때만 업데이트)
    $('.csm-list').on('scroll', function() {
        if (!isDragging) {
            updateScrollbar();
        }
    });
    
    // 리사이즈 이벤트 리스너
    $(window).on('resize', function() {
        setTimeout(updateScrollbar, 100);
    });
    
    // 초기 업데이트 (여러 번 시도하여 DOM이 완전히 로드된 후 실행)
    setTimeout(updateScrollbar, 100);
    setTimeout(updateScrollbar, 300);
    setTimeout(updateScrollbar, 500);
}

// .mainPage가 없는 페이지에서는 .left-cont-menu와 .gnb-notice-flow 숨기기
function initLeftContMenu() {
    // .mainPage 클래스를 가진 요소가 있는지 확인
    var hasMainPage = $('.mainPage').length > 0;
    
    // .mainPage가 없는 경우 .left-cont-menu와 .gnb-notice-flow 숨기기
    if (!hasMainPage) {
        $('.left-cont-menu').each(function() {
            this.style.setProperty('display', 'none', 'important');
        });
        $('.gnb-notice-flow').each(function() {
            this.style.setProperty('display', 'none', 'important');
        });
    }
}

/* =========================================
    Toastify 커스텀 팝업 함수
   ========================================= */
/**
 * Toastify 커스텀 팝업을 표시하는 함수
 * @param {Object} options - 팝업 옵션
 * @param {string} options.type - 팝업 타입 ('success' | 'warning' | 'error' | 'info')
 * @param {string} options.message - 표시할 메시지
 * @param {number} [options.duration=3000] - 표시 시간 (밀리초)
 * @param {string} [options.position='left'] - 위치 ('left' | 'right')
 * @param {string} [options.gravity='bottom'] - 중력 ('bottom' | 'top')
 */
function showToast(options) {
    var defaults = {
        type: 'warning',
        message: '',
        duration: 3000,
        position: 'left',
        gravity: 'bottom'
    };
    
    var config = $.extend({}, defaults, options);
    
    // 타입별 아이콘 설정
    var iconMap = {
        success: '#icon_success',
        warning: '#icon_Warning',
        error: '#icon_Warning',
        info: '#icon_Inform'
    };
    
    var iconId = iconMap[config.type] || iconMap.warning;
    var toastClass = config.type === 'success' ? 'toast-success' : '';
    
    // 커스텀 토스트 HTML 생성
    var toastHtml = '<div class="toast-custom ' + toastClass + '">' +
        '<div class="toast-content">' +
        '<div class="toast-icon"><svg width="24" height="24"><use href="' + iconId + '"></use></svg></div>' +
        '<div class="toast-text">' + config.message + '</div>' +
        '<div class="toast-close"><svg width="24" height="24"><use href="#icon_close_x"></use></svg></div>' +
        '</div>' +
        '<div class="toast-progress">' +
        '<div class="toast-progress-bar ' + (config.type === 'success' ? 'toast-progress-success' : '') + '" style="animation: progressBar ' + (config.duration / 1000) + 's linear forwards;"></div>' +
        '</div>' +
        '</div>';
    
    var toastElement = $(toastHtml)[0];
    
    var toast = Toastify({
        node: toastElement,
        duration: config.duration,
        gravity: config.gravity,
        position: config.position,
        close: false,
        offset: {
            x: 20,
            y: 20
        },
        style: {
            background: "transparent",
            padding: "0",
            boxShadow: "none"
        },
        onClick: function() {
            toast.hideToast();
        }
    });
    
    toast.showToast();
    
    // 닫기 버튼 클릭 이벤트
    setTimeout(function() {
        $(toastElement).find('.toast-close').on('click', function() {
            toast.hideToast();
        });
    }, 100);
    
    return toast;
}

// 알림 영역 중첩 스크롤 충돌 방지
function initNotificationScroll() {
    // notifc-scroll-area에서 스크롤할 때 부모 스크롤 전파 차단
    $('.notifc-scroll-area').on('wheel', function(e) {
        var $this = $(this);
        var scrollTop = this.scrollTop;
        var scrollHeight = this.scrollHeight;
        var height = $this.outerHeight();
        var deltaY = e.originalEvent.deltaY;
        var isScrollingDown = deltaY > 0;
        var isScrollingUp = deltaY < 0;
        
        // 위로 스크롤하는 경우
        if (isScrollingUp && scrollTop === 0) {
            // 내부 스크롤이 맨 위에 있으면 외부 스크롤 허용
            return true;
        }
        
        // 아래로 스크롤하는 경우
        if (isScrollingDown && scrollTop + height >= scrollHeight - 1) {
            // 내부 스크롤이 맨 아래에 있으면 외부 스크롤 허용
            return true;
        }
        
        // 내부 스크롤 영역에 스크롤 여유가 있으면 외부 스크롤 차단
        e.stopPropagation();
    });
}

// DOM 로드 완료 후 실행
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        initNotificationScroll();
    });
} else {
    initNotificationScroll();
}
