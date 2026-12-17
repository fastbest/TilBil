package uz.fastbest.tilbil;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import java.util.Random;

public class EslatmaReceiver extends BroadcastReceiver {
    private static final String[] MATNLAR = {
        "Bugungi 5 daqiqangiz sizni kutyapti. Bitta dars — va seriya davom etadi!",
        "Arab tilida bugun bitta yangi soʻz oʻrganamizmi?",
        "Kichik qadam — katta natija. Darsni boshlaymizmi?",
        "Suhbatdoshlaringiz sizni kutyapti: bugungi suhbatni tinglang.",
        "Bugungi maqsadingizga oz qoldi. Davom etamiz!",
        "Doska tayyor! Sindarov sizni kutyapti. Qani, bir partiya — bitta dars!",
        "Sindarov: «Hmm... bugun hali birorta yurish qilmadik-ku!»"
    };

    @Override
    public void onReceive(Context c, Intent intent) {
        String a = intent.getAction();
        if (Intent.ACTION_BOOT_COMPLETED.equals(a) || "android.intent.action.MY_PACKAGE_REPLACED".equals(a)) {
            Eslatma.rejala(c); SeriyaWidget.yangila(c); return;
        }
        SharedPreferences p = Eslatma.prefs(c);
        if (!p.getBoolean("yoqiq", false)) return;
        if (Eslatma.bugun().equals(p.getString("oxirgiKun", ""))) return; // bugun allaqachon dars qilingan
        if (p.getBoolean("tatil", false)) return;
        int tur = intent.getIntExtra("tur", 1), seriya = p.getInt("seriya", 0);
        String sarlavha, matn;
        if (tur == 2 && seriya > 0) {
            sarlavha = seriya + " kunlik seriyangiz xavfda";
            matn = "Bugun hali dars qilmadingiz. Bitta qisqa dars seriyani saqlaydi.";
        } else if (tur == 2) {
            return;
        } else {
            sarlavha = seriya > 0 ? "Seriya: " + seriya + " kun" : "TilBil";
            matn = MATNLAR[new Random().nextInt(MATNLAR.length)];
        }
        Eslatma.kanal(c);
        Intent och = new Intent(c, MainActivity.class);
        och.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(c, 0, och, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, Eslatma.KANAL) : new Notification.Builder(c);
        b.setSmallIcon(R.drawable.ic_bildirish).setContentTitle(sarlavha).setContentText(matn)
            .setStyle(new Notification.BigTextStyle().bigText(matn)).setContentIntent(pi).setAutoCancel(true);
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        try { if (nm != null) nm.notify(100 + tur, b.build()); } catch (SecurityException e) { /* ruxsat berilmagan */ }
    }
}
