package ru.avtoimperia.game;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

/** 0.80 (ТЗ 8.45, 8.53): код сохранения уходит из игры ФАЙЛОМ — через окно «Поделиться».
 *  Файл лежит в кэше приложения (папка share); другим приложениям он виден только по выданной на время ссылке. */
public class ShareProvider extends ContentProvider {
    static File dir(android.content.Context c) { File d = new File(c.getCacheDir(), "share"); d.mkdirs(); return d; }
    private File fileOf(Uri u) throws FileNotFoundException {
        String n = u.getLastPathSegment();
        if (n == null || n.contains("/") || n.contains("..")) throw new FileNotFoundException();
        File f = new File(dir(getContext()), n);
        if (!f.isFile()) throw new FileNotFoundException(n);
        return f;
    }
    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri u) {
        String n = String.valueOf(u.getLastPathSegment());
        return n.endsWith(".png") ? "image/png" : n.endsWith(".jpg") ? "image/jpeg" : "text/plain";
    }
    @Override public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException {
        return ParcelFileDescriptor.open(fileOf(u), ParcelFileDescriptor.MODE_READ_ONLY);
    }
    @Override public Cursor query(Uri u, String[] proj, String sel, String[] args, String sort) {
        if (proj == null) proj = new String[] { OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE };
        MatrixCursor c = new MatrixCursor(proj, 1);
        try {
            File f = fileOf(u);
            Object[] row = new Object[proj.length];
            for (int i = 0; i < proj.length; i++) {
                if (OpenableColumns.DISPLAY_NAME.equals(proj[i])) row[i] = f.getName();
                else if (OpenableColumns.SIZE.equals(proj[i])) row[i] = f.length();
            }
            c.addRow(row);
        } catch (FileNotFoundException e) { /* пустой ответ */ }
        return c;
    }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
