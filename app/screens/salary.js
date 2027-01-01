// app/screens/salary.js — המשכורות
import { emptyBox } from '../domain.js';

function viewSalary() {
  return '<section class="card">' + emptyBox('pay', 'אין עדיין משכורות') + '</section>';
}

export { viewSalary };
