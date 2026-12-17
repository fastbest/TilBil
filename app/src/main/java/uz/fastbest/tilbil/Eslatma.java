package uz.fastbest.tilbil;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import java.util.Calendar;

/** Kunlik eslatma: internetsiz, AlarmManager orqali. */
public final class Eslatma {
    static final String PREF = "tilbil";
    static final String KANAL = "eslatma";

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences(PREF, Context.MODE_PRIVATE); }

    static String bugun() {
        Calendar k = Calendar.getInstance();
        return k.get(Calendar.YEAR) + "-" + (k.get(Calendar.MONTH) + 1) + "-" + k.get(Calendar.DAY_OF_MONTH);
    }

    static PendingIntent pi(Context c, int kod) {
        Intent i = new Intent(c, EslatmaReceiver.class);
        i.putExtra("tur", kod);
        return PendingIntent.getBroadcast(c, kod, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static long keyingi(int soat, int daqiqa) {
        Calendar k = Calendar.getInstance();
        k.set(Calendar.HOUR_OF_DAY, soat); k.set(Calendar.MINUTE, daqiqa); k.set(Calendar.SECOND, 0); k.set(Calendar.MILLISECOND, 0);
        if (k.getTimeInMillis() <= System.currentTimeMillis()) k.add(Calendar.DAY_OF_MONTH, 1);
        return k.getTimeInMillis();
    }

    /** Sozlamalarga qarab eslatmalarni qayta rejalashtiradi. */
    static void rejala(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        am.cancel(pi(c, 1)); am.cancel(pi(c, 2));
        SharedPreferences p = prefs(c);
        if (!p.getBoolean("yoqiq", false)) return;
        int soat = p.getInt("soat", 19), daqiqa = p.getInt("daqiqa", 0);
        am.setInexactRepeating(AlarmManager.RTC_WAKEUP, keyingi(soat, daqiqa), AlarmManager.INTERVAL_DAY, pi(c, 1));
        // Kechki "seriya xavfda" eslatmasi (faqat bugun dars qilinmagan boʻlsa koʻrsatiladi)
        if (soat < 21) am.setInexactRepeating(AlarmManager.RTC_WAKEUP, keyingi(21, 30), AlarmManager.INTERVAL_DAY, pi(c, 2));
    }

    static void kanal(Context c) {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null && nm.getNotificationChannel(KANAL) == null) {
                NotificationChannel ch = new NotificationChannel(KANAL, "Kunlik eslatma", NotificationManager.IMPORTANCE_DEFAULT);
                ch.setDescription("Har kuni dars qilishni eslatadi");
                nm.createNotificationChannel(ch);
            }
        }
    }
}
