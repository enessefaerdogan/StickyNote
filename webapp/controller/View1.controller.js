sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",

  "sap/m/Dialog",
  "sap/m/VBox",
  "sap/m/Label",
  "sap/m/Input",
  "sap/m/TextArea",
  "sap/m/Button",
  "sap/m/MessageToast",
  "sap/ui/core/HTML"
], function (
  Controller,
  JSONModel,
  Dialog,
  VBox,
  Label,
  Input,
  TextArea,
  Button,
  MessageToast,
  HTML
) {
  "use strict";

  return Controller.extend("com.smod.ux.stn.stickynote.controller.View1", {

    onInit: function () {

      this._aPresetColors = [
        "#ffffff", "#fef3c7", "#fde68a", "#fecaca", "#fda4af",
        "#fbcfe8", "#e9d5ff", "#c7d2fe", "#bfdbfe", "#bae6fd",
        "#a7f3d0", "#bbf7d0", "#d9f99d", "#f5f5f4", "#e7e5e4",
        "#d6d3d1", "#a8a29e", "#64748b", "#1f2937", "#0f766e"
      ];

      const aInitial = [
        { id: String(Date.now()), title: "Yeni Mesaj", content: "Mesaaaj", color: "#ffffff" },
        { id: String(Date.now() + 1), title: "ENES", content: "Açıklama", color: "#0f766e" }
      ];

      this.getView().setModel(new JSONModel({ items: aInitial }), "notes");

      this.getView().setModel(new JSONModel({
        mode: "add",     
        id: "",
        title: "",
        content: "",
        color: "#ffffff"
      }), "noteForm");

      const oBox = this.byId("cardsBox");
      oBox.addEventDelegate({
        onAfterRendering: function () {
          this._applyCardColors();
        }.bind(this)
      });
    },

    _applyCardColors: function () {
      const oBox = this.byId("cardsBox");
      if (!oBox) return;

      (oBox.getItems() || []).forEach(function (oTile) {
        const oCtx = oTile.getBindingContext("notes");
        const oNote = oCtx && oCtx.getObject();
        const sColor = (oNote && oNote.color) ? String(oNote.color) : "#ffffff";

        const dom = oTile.getDomRef();
        if (dom) dom.style.backgroundColor = sColor;
      });
    },

    _paintTileById: function (sId, sColor) {
      const oBox = this.byId("cardsBox");
      if (!oBox) return;

      (oBox.getItems() || []).forEach(function (oTile) {
        const oCtx = oTile.getBindingContext("notes");
        const oNote = oCtx && oCtx.getObject();
        if (!oNote) return;

        if (String(oNote.id) === String(sId)) {
          const dom = oTile.getDomRef();
          if (dom) dom.style.backgroundColor = sColor;
        }
      });
    },

    _findNoteIndexById: function (sId) {
      const aItems = this.getView().getModel("notes").getProperty("/items") || [];
      return aItems.findIndex(n => String(n.id) === String(sId));
    },

    _getNoteDialog: function () {
      if (this._oNoteDialog) return this._oNoteDialog;

      const oView = this.getView();

const oTitleInput = new Input(this.createId("inpTitle"), {
  width: "100%",
  placeholder: "Başlık giriniz",
  value: "{noteForm>/title}",
  maxLength: 120
}).addStyleClass("stnField stnBounded");

const oContentTA = new TextArea(this.createId("taContent"), {
  width: "100%",
  rows: 10,
  growing: true,
  placeholder: "Not içeriğini giriniz",
  value: "{noteForm>/content}"
}).addStyleClass("stnField stnBounded stnBoundedTA");

      this._oSwatchHtml = new HTML({
        content: this._buildSwatchHtml()
      });

      this._oSwatchHtml.addEventDelegate({
        onAfterRendering: function () {
          this._wireSwatchClicks();
          this._syncSelectedSwatchFromForm();
        }.bind(this)
      });

      const oContent = new VBox({
        width: "100%",
        renderType: "Bare",
        items: [
          new Label({ text: "Başlık", required: true }).addStyleClass("stnLbl"),
          oTitleInput,

          new Label({ text: "İçerik", required: true })
            .addStyleClass("stnLbl sapUiSmallMarginTop"),
          oContentTA,

          new Label({ text: "Renk" })
            .addStyleClass("stnLbl sapUiSmallMarginTop"),
          this._oSwatchHtml
        ]
      }).addStyleClass("sapUiSmallMargin");

      this._oSaveBtn = new Button({
        text: "Kaydet",
        type: "Emphasized",
        press: this.onSaveNote.bind(this)
      });

      this._oDeleteBtn = new Button({
        text: "Sil",
        icon: "sap-icon://delete",
        type: "Reject",
        press: this.onDeleteFromDialog.bind(this)
      });

      this._oCloseBtn = new Button({
        text: "Kapat",
        press: function () { this._oNoteDialog.close(); }.bind(this)
      });

      this._oNoteDialog = new Dialog({
        title: "Not",
        draggable: true,
        resizable: true,
        stretchOnPhone: true,
        contentWidth: "48rem",
        contentHeight: "28rem",
        horizontalScrolling: false,
        verticalScrolling: true,
        content: [oContent],

        buttons: [
  this._oDeleteBtn,
  this._oSaveBtn,
  this._oCloseBtn   
]
      }).addStyleClass("stnAddDialog");

      this._oNoteDialog.setModel(oView.getModel("noteForm"), "noteForm");
      oView.addDependent(this._oNoteDialog);

      return this._oNoteDialog;
    },

_buildSwatchHtml: function () {
  const a = this._aPresetColors || [];
  const sItems = a.map(function (c) {
    const color = String(c);
    return (
      `<button type="button"
         class="stnSwatch"
         data-color="${color}"
         title="${color}"
         style="
           width:28px;height:28px;border-radius:8px;
           border:1px solid rgba(0,0,0,0.22);
           cursor:pointer;background:${color};
           box-shadow:0 3px 8px rgba(0,0,0,0.10);
           padding:0;
         ">
       </button>`
    );
  }).join("");

  return (
    `<div class="stnColorGrid"
       style="display:grid;grid-template-columns:repeat(10, 1fr);gap:6px;padding:4px 0;"
       onclick="event.stopPropagation()"
       onmousedown="event.stopPropagation()"
       onpointerdown="event.stopPropagation()">
      ${sItems}
    </div>`
  );
},

formatContentPreview: function (sText) {
  const s = String(sText || "");
  const LIMIT = 70;

  if (s.length <= LIMIT) return s;

  return s.slice(0, LIMIT) + "...";
},



    _wireSwatchClicks: function () {
      const dom = this._oSwatchHtml && this._oSwatchHtml.getDomRef();
      if (!dom) return;

      if (this._onSwatchClickBound) {
        dom.removeEventListener("click", this._onSwatchClickBound, true);
      }

      this._onSwatchClickBound = function (e) {
        const btn = e.target && e.target.closest && e.target.closest(".stnSwatch");
        if (!btn) return;

        e.preventDefault();
        e.stopPropagation();

        const sColor = btn.getAttribute("data-color");
        if (!sColor) return;

        this._markSelectedSwatch(btn);

        const oForm = this.getView().getModel("noteForm");
        const sMode = String(oForm.getProperty("/mode") || "add");
        const sId = String(oForm.getProperty("/id") || "");

        oForm.setProperty("/color", sColor);

        if (sMode === "edit" && sId) {
          const i = this._findNoteIndexById(sId);
          if (i >= 0) {
            this.getView().getModel("notes").setProperty(`/items/${i}/color`, sColor);
            this._paintTileById(sId, sColor);
          }
        }
      }.bind(this);

      dom.addEventListener("click", this._onSwatchClickBound, true);
    },

    _markSelectedSwatch: function (btnEl) {
      const dom = this._oSwatchHtml && this._oSwatchHtml.getDomRef();
      if (!dom) return;

      dom.querySelectorAll(".stnSwatch").forEach(function (b) {
        b.style.outline = "none";
        b.style.boxShadow = "0 4px 10px rgba(0,0,0,0.10)";
      });

      btnEl.style.outline = "3px solid rgba(0,0,0,0.35)";
      btnEl.style.outlineOffset = "2px";
      btnEl.style.boxShadow = "0 10px 20px rgba(0,0,0,0.18)";
    },

    _syncSelectedSwatchFromForm: function () {
      const dom = this._oSwatchHtml && this._oSwatchHtml.getDomRef();
      if (!dom) return;

      const sColor = String(this.getView().getModel("noteForm").getProperty("/color") || "");
      if (!sColor) return;

      const btn = dom.querySelector(`.stnSwatch[data-color="${sColor}"]`);
      if (btn) this._markSelectedSwatch(btn);
    },

    onOpenAddNote: function () {
      const oForm = this.getView().getModel("noteForm");
      oForm.setProperty("/mode", "add");
      oForm.setProperty("/id", String(Date.now()));
      oForm.setProperty("/title", "");
      oForm.setProperty("/content", "");
      oForm.setProperty("/color", "#ffffff");

      const oDlg = this._getNoteDialog();
      oDlg.setTitle("Yeni Not Ekle");

      this._oSaveBtn.setText("Ekle");
      this._oDeleteBtn.setVisible(false); 

      oDlg.open();
    },

    onNotePress: function (oEvent) {
      const oCtx = oEvent.getSource().getBindingContext("notes");
      if (!oCtx) return;

      const oNote = oCtx.getObject();
      const oForm = this.getView().getModel("noteForm");

      oForm.setProperty("/mode", "edit");
      oForm.setProperty("/id", oNote.id);
      oForm.setProperty("/title", oNote.title || "");
      oForm.setProperty("/content", oNote.content || "");
      oForm.setProperty("/color", oNote.color || "#ffffff");

      const oDlg = this._getNoteDialog();
      oDlg.setTitle("Not Düzenle");

      this._oSaveBtn.setText("Güncelle");
      this._oDeleteBtn.setVisible(true); 

      oDlg.open();
    },

    onSaveNote: function () {
      const oForm = this.getView().getModel("noteForm");
      const oNotes = this.getView().getModel("notes");

      const sMode = String(oForm.getProperty("/mode") || "add");
      const sId = String(oForm.getProperty("/id") || "");
      const sTitle = String(oForm.getProperty("/title") || "").trim();
      const sContent = String(oForm.getProperty("/content") || "").trim();
      const sColor = String(oForm.getProperty("/color") || "#ffffff");

      if (!sTitle) { MessageToast.show("Başlık zorunludur."); return; }
      if (!sContent) { MessageToast.show("İçerik zorunludur."); return; }

      const aItems = oNotes.getProperty("/items") || [];

      if (sMode === "add") {
        aItems.push({
          id: sId || String(Date.now()),
          title: sTitle,
          content: sContent,
          color: sColor
        });
        oNotes.setProperty("/items", aItems);
        MessageToast.show("Not eklendi.");
      } else {
        const i = this._findNoteIndexById(sId);
        if (i >= 0) {
          oNotes.setProperty(`/items/${i}/title`, sTitle);
          oNotes.setProperty(`/items/${i}/content`, sContent);
          oNotes.setProperty(`/items/${i}/color`, sColor);
          MessageToast.show("Not güncellendi.");
        }
      }

      this._oNoteDialog.close();

      setTimeout(function () {
        this._applyCardColors();
      }.bind(this), 0);
    },

    onDeleteFromDialog: function () {
      const oForm = this.getView().getModel("noteForm");
      const sId = String(oForm.getProperty("/id") || "");
      if (!sId) return;

      const oNotes = this.getView().getModel("notes");
      const aItems = oNotes.getProperty("/items") || [];
      const i = this._findNoteIndexById(sId);
      if (i < 0) return;

      aItems.splice(i, 1);
      oNotes.setProperty("/items", aItems);

      this._oNoteDialog.close();
      MessageToast.show("Not silindi.");

      setTimeout(function () {
        this._applyCardColors();
      }.bind(this), 0);
    },

    onExit: function () {
      if (this._oNoteDialog) {
        this._oNoteDialog.destroy();
        this._oNoteDialog = null;
      }
    }
  });
});
