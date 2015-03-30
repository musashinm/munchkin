$(document).ready(function () {
    var index   = 0;
    var players = Array();
    var limit   = 10;
    
    var table = $('#game_progress > tbody');
    
    $('#config_game').on('show.bs.modal', function (e) {
        var target = $('#config_game_target');
        
        target.val(limit);
        
        return true;
    });
    
    $('#config_game_save').click(function () {
        var modal  = $('#config_game');
        var target = $('#config_game_target');
        
        limit = parseInt(target.val());
        
        modal.modal('hide');
        
        target.val(10);
        
        return true;
    });
    
    $('#add_player').on('shown.bs.modal', function (e) {
        var name = $('#add_player_name');
        
        name.focus();
        
        return true;
    });
    
    $('#add_player_save').click(function () {
        var modal  = $('#add_player');
        var name   = $('#add_player_name');
        var gender = $('#add_player_gender');
        var status = true;
        
        if (name.val() == '') {
            status = false;
            
            name.parents('.form-group')
                .addClass('has-warning');
        }
        
        if (status) {
            players[index] = {
                name   : name.val(),
                gender : gender.val(),
                level  : 1,
                bonus  : 0
            };
            
            index++;
            
            table.updateTable(players);
            
            modal.modal('hide');
            
            name.val('');
            gender.val('Male');
            
            name.parents('.form-group')
                .removeClass('has-warning');
        }
        
        return true;
    });
    
    $('#change_player').on('show.bs.modal', function (e) {
        var element = $(e.relatedTarget);
        var player  = players[element.attr('data-value')];
        var key     = $('#change_player_key');
        var name    = $('#change_player_name');
        var gender  = $('#change_player_gender');
        var level   = $('#change_player_level');
        var bonus   = $('#change_player_bonus');
        
        key.val(element.attr('data-value'));
        name.val(player.name);
        gender.val(player.gender);
        level.val(player.level);
        bonus.val(player.bonus);
        
        return true;
    });
    
    $('.change-player-add').click(function () {
        var element = $(this);
        var target  = $('#change_player_' + element.attr('data-value'));
        
        target.val(parseInt(target.val()) + 1);
        
        return true;
    });
    
    $('.change-player-remove').click(function () {
        var element = $(this);
        var target  = $('#change_player_' + element.attr('data-value'));
        
        target.val(parseInt(target.val()) - 1);
        
        return true;
    });
    
    $('#change_player_save').click(function () {
        var modal  = $('#change_player');
        var key    = $('#change_player_key');
        var name   = $('#change_player_name');
        var gender = $('#change_player_gender');
        var level  = $('#change_player_level');
        var bonus  = $('#change_player_bonus');
        var game   = {
            modal   : $('#end_game'),
            message : $('#end_game_message')
        };
        var over   = {};
        var status = true;
        var html   = "";
        
        if (name.val() == '') {
            status = false;
            
            name.parents('.form-group')
                .addClass('has-warning');
        }
        
        if (level.val() == '') {
            status = false;
            
            level.parents('.form-group')
                .addClass('has-warning');
        } else if (parseInt(level.val()) < 1) {
            status = false;
            
            level.parents('.form-group')
                .addClass('has-warning');
        }
        
        if (bonus.val() == '') {
            status = false;
            
            bonus.parents('.form-group')
                .addClass('has-warning');
        }
        
        if (status) {
            players[key.val()] = {
                name   : name.val(),
                gender : gender.val(),
                level  : parseInt(level.val()),
                bonus  : parseInt(bonus.val())
            };
            
            table.updateTable(players);
            
            modal.modal('hide');
            
            over = {
                level  : parseInt(level.val()),
                player : name.val()
            };
            
            key.val('');
            name.val('');
            gender.val('Male');
            level.val('');
            bonus.val('');
            
            name.parents('.form-group')
                .removeClass('has-warning');
            level.parents('.form-group')
                .removeClass('has-warning');
            bonus.parents('.form-group')
                .removeClass('has-warning');
            
            if (over.level >= limit) {
                html+= "<h3 class=\"text-center\">Congratulations</h3>";
                html+= "<h1 class=\"text-center\">" + over.player + "</h1>";
                html+= "<h2 class=\"text-center\">You Win</h2>";
                
                game.message.html(html);
                game.modal.modal('show');
            }
        }
        
        return true;
    });
    
    $('#end_game').on('hidden.bs.modal', function (e) {
        location.reload();
        
        return true;
    });
    
    return true;
});

$.fn.updateTable = function (datas) {
    var element = $(this);
    var html    = "";
    
    $.each(datas, function (key, data) {
        var icon  = {
            gender : 'mars'
        };
        var total = data.level + data.bonus;
        
        if (data.gender == 'Female') {
            icon.gender = 'venus';
        }
        
        html+= "<tr>";
        html+= "<td nowrap=\"nowrap\" class=\"text-center\">";
        html+= "<a href=\"#\" title=\"Change Player Stats\"class=\"btn btn-primary btn-xs\" data-target=\"#change_player\" data-toggle=\"modal\" data-value=\"" + key + "\">";
        html+= "<span class=\"glyphicon glyphicon-pencil\" aria-hidden=\"true\"></span>";
        html+= "</a>";
        html+= "</td>";
        html+= "<td>" + data.name + "</td>";
        html+= "<td class=\"text-center\"><i class=\"fa fa-" + icon.gender + "\"></i></td>";
        html+= "<td class=\"text-right\">" + data.level + "</td>";
        html+= "<td class=\"text-right\">" + total + "</td>";
        html+= "</tr>";
        
        return true;
    });
    
    element.html(html);
    
    return element;
};