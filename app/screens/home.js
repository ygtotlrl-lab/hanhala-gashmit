// app/screens/home.js — המסך הראשי: בחירה בין גיוס למשכורות
import { esc } from '../../core/ui.js';
import { dayNoon, dayToday } from '../../core/util.js';
import { hebrewDate } from '../../core/hebrew.js';
import { AREAS } from '../constants.js';
import { icon } from '../icons.js';

function viewHome() {
  var d = dayNoon(dayToday());
  return '<div class="home"><div class="home-date"><b>' + esc(d.toLocaleDateString('he-IL', { weekday: 'long' })) + '</b><span>' + esc(hebrewDate(d)) + '</span></div>' +
    '<div class="home-parts">' + AREAS.map(function (a) {
      return '<button class="home-part" data-act="area" data-area="' + a.id + '"><span class="ic">' + icon(a.ic) + '</span>' +
        '<span class="tx"><b>' + esc(a.label) + '</b><small>' + esc(a.sub) + '</small></span><span class="go">' + icon('next') + '</span></button>';
    }).join('') + '</div></div>';
}

export { viewHome };
