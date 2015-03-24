$(document).ready(function () {
    var index   = 0;
    var players = Array();
    
    var table = $('#game_progress > tbody');
    
    $('#add_player_save').click(function () {
        var modal  = $('#add_player');
        var name   = $('#add_player_name');
        var gender = $('#add_player_gender');
        var status = true;
        
        if (name.val() == '') {
            status = false;
            
            name.parent('.form-group')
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
            
            name.parent('.form-group')
                .removeClass('has-warning');
        }
        
        return true;
    });
    
    $('#change_player').on('shown.bs.modal', function (e) {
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
    
    $('#change_player_save').click(function () {
        var modal  = $('#change_player');
        var key    = $('#change_player_key');
        var name   = $('#change_player_name');
        var gender = $('#change_player_gender');
        var level  = $('#change_player_level');
        var bonus  = $('#change_player_bonus');
        var status = true;
        
        if (name.val() == '') {
            status = false;
            
            name.parent('.form-group')
                .addClass('has-warning');
        }
        
        if (level.val() == '') {
            status = false;
            
            level.parent('.form-group')
                .addClass('has-warning');
        }
        
        if (bonus.val() == '') {
            status = false;
            
            bonus.parent('.form-group')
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
            
            name.val('');
            gender.val('Male');
            level.val('');
            bonus.val('');
            
            name.parent('.form-group')
                .removeClass('has-warning');
            level.parent('.form-group')
                .removeClass('has-warning');
            bonus.parent('.form-group')
                .removeClass('has-warning');
        }
        
        return true;
    });
    
    return true;
});

$.fn.updateTable = function (datas) {
    var element = $(this);
    var html    = "";
    
    $.each(datas, function (key, data) {
        var total = data.level + data.bonus;
        
        html+= "<tr>";
        html+= "<td>";
        html+= "<a href=\"#\" title=\"Change Player Stats\" data-target=\"#change_player\" data-toggle=\"modal\" data-value=\"" + key + "\">";
        html+= "<span class=\"glyphicon glyphicon-edit\" aria-hidden=\"true\"></span>";
        html+= "</a>";
        html+= "</td>";
        html+= "<td>" + data.name + "</td>";
        html+= "<td>" + data.gender + "</td>";
        html+= "<td class=\"text-right\">" + total + "</td>";
        html+= "</tr>";
        
        return true;
    });
    
    element.html(html);
    
    return element;
};