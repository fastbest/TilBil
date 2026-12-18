package uz.fastbest.tilbil;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

/** Bosh ekran vidjeti: seriya va bugungi maqsad. */
public class SeriyaWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) { yangila(c); }

    static void yangila(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, SeriyaWidget.class));
        if (ids == null || ids.length == 0) return;
        SharedPreferences p = Eslatma.prefs(c);
        boolean bugun = Eslatma.bugun().equals(p.getString("oxirgiKun", ""));
        int seriya = p.getInt("seriya", 0), xp = bugun ? p.getInt("bugunXp", 0) : 0, maqsad = Math.max(1, p.getInt("maqsad", 20));
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_seriya);
        v.setTextViewText(R.id.w_seriya, String.valueOf(seriya));
        String til = p.getString("til", "uz");
        v.setTextViewText(R.id.w_holat, "en".equals(til) ? (bugun ? "Done today" : "No lesson yet today") : "ru".equals(til) ? (bugun ? "Сегодня выполнено" : "Сегодня ещё нет урока") : (bugun ? "Bugun bajarildi" : "Bugun hali dars yoʻq"));
        v.setTextViewText(R.id.w_xp, xp + " / " + maqsad + " XP");
        v.setProgressBar(R.id.w_bar, maqsad, Math.min(xp, maqsad), false);
        v.setImageViewResource(R.id.w_olov, bugun ? R.drawable.ic_olov : R.drawable.ic_olov_xira);
        Intent och = new Intent(c, MainActivity.class);
        v.setOnClickPendingIntent(R.id.w_ildiz, PendingIntent.getActivity(c, 1, och, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        m.updateAppWidget(ids, v);
    }
}
